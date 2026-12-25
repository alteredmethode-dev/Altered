/**
 * Plays synthesized WAV speech cleanly through Web Audio API with zero echo
 * and zero reverb, preserving the voice's natural steady tone and pace.
 */

let sharedCtx: AudioContext | null = null;
let activeSource: AudioBufferSourceNode | null = null;
let activeGain: GainNode | null = null;

const MAX_CACHED_CLIPS = 40;
const audioClipCache = new Map<string, string>();

export function getCachedDreamAudio(voice: string, text: string): string | null {
  const key = `${voice}::${text.trim()}`;
  return audioClipCache.get(key) ?? null;
}

export function setCachedDreamAudio(voice: string, text: string, base64Wav: string): void {
  const key = `${voice}::${text.trim()}`;
  if (audioClipCache.size >= MAX_CACHED_CLIPS) {
    const oldestKey = audioClipCache.keys().next().value;
    if (oldestKey) audioClipCache.delete(oldestKey);
  }
  audioClipCache.set(key, base64Wav);
}

function getAudioContext(): AudioContext {
  const Ctor =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) {
    throw new Error('AUDIO_UNSUPPORTED');
  }
  if (!sharedCtx) {
    sharedCtx = new Ctor();
  }
  return sharedCtx;
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function stopDreamSpeech(): void {
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
    } catch {
      // Source may have already finished
    }
    try {
      activeSource.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    activeSource = null;
  }
  if (activeGain) {
    try {
      activeGain.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    activeGain = null;
  }
}

export async function playDreamSpeech(
  base64Wav: string,
  onEnded?: () => void
): Promise<void> {
  stopDreamSpeech();
  const ctx = getAudioContext();
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }

  const audioBuffer = await ctx.decodeAudioData(base64ToArrayBuffer(base64Wav).slice(0));
  const source = ctx.createBufferSource();
  source.buffer = audioBuffer;
  source.playbackRate.value = 1.0;

  const masterGain = ctx.createGain();
  masterGain.gain.value = 1.0;

  source.connect(masterGain);
  masterGain.connect(ctx.destination);

  activeSource = source;
  activeGain = masterGain;

  source.onended = () => {
    if (activeSource === source) {
      activeSource = null;
      activeGain = null;
    }
    onEnded?.();
  };

  source.start(0);
}
