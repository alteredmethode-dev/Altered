import { GoogleGenAI } from '@google/genai';

export type GuideVoiceId = 'female' | 'male';

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

// Dedicated v1beta client for Gemini 3.8 TTS (SDK 3.x defaults to v1 where TTS returns 404).
let cachedAudioClient: GoogleGenAI | null = null;

function getAudioClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('GEMINI_API_KEY_MISSING');
    (err as Error & { statusCode?: number }).statusCode = 503;
    throw err;
  }

  if (!cachedAudioClient) {
    cachedAudioClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAudioClient;
}

const VOICE_MAP: Record<GuideVoiceId, { voice: string; style: string }> = {
  female: {
    voice: 'Zephyr',
    style:
      'Mladší, svěží a přirozený ženský hlas (kolem 25 let), čistá a jasná barva hlasu. Přitom zůstává naprosto stabilní, pevný, klidný a uzemněný — žádné nadšení, žádné vzrušení ani přehnaná intonace. Není chladný ani odtažitý, je v něm tichý, opravdový zájem o to, co říká druhý člověk. Přirozené, vyrovnané tempo běžné řeči bez protahování slov nebo koncovek.',
  },
  male: {
    voice: 'Puck',
    style:
      'Mladší, svěží a přirozený mužský hlas (kolem 25 let), čistá a jasná barva hlasu. Přitom zůstává naprosto stabilní, pevný, klidný a uzemněný — žádné nadšení, žádné vzrušení ani přehnaná intonace. Není chladný ani odtažitý, je v něm tichý, opravdový zájem o to, co říká druhý člověk. Přirozené, vyrovnané tempo běžné řeči bez protahování slov nebo koncovek.',
  },
};

export async function synthesizeGuideSpeech(
  text: string,
  voiceId: GuideVoiceId
): Promise<{ audioBase64: string; mimeType: string }> {
  const ai = getAudioClient();
  const preset = VOICE_MAP[voiceId];

  const interaction = await ai.interactions.create({
    model: TTS_MODEL,
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style: preset.style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'cs-CZ',
          voice: preset.voice,
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw new Error('EMPTY_AUDIO_RESPONSE');
  }

  return {
    audioBase64: audio.data,
    mimeType: audio.mime_type || 'audio/wav',
  };
}

const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/ogg',
  'audio/wav',
  'audio/mpeg',
  'audio/x-m4a',
  'audio/aac',
]);

export function normalizeAudioMimeType(rawMime: string): string | null {
  const base = rawMime.split(';')[0].trim().toLowerCase();
  return ALLOWED_AUDIO_MIMES.has(base) ? base : null;
}

export async function transcribeGuideAudio(
  audioBase64: string,
  mimeType: string
): Promise<string> {
  const ai = getAudioClient();
  const interaction = await ai.interactions.create({
    model: TRANSCRIBE_MODEL,
    input: [
      {
        type: 'audio',
        data: audioBase64,
        mime_type: mimeType,
      },
      {
        type: 'text',
        text: 'Přepiš přesně tuto mluvenou zprávu v češtině do textu. Vrať pouze samotný přepis bez komentářů, nadpisů a bez uvozovek. Pokud v nahrávce není žádná srozumitelná řeč, vrať prázdný řetězec.',
      },
    ],
    store: false,
  });

  return (interaction.output_text ?? '').trim();
}
