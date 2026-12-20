import { type FormEvent, type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { GalleryArtwork, GuideMessage, GuideSummary } from '../types/app';
import { ArtworkFrame } from '../components/gallery/ArtworkFrame';
import { GuidePortalAvatar, GuideSilhouetteBadge } from '../components/guide/GuidePortalAvatar';
import { GuideSummaryCard } from '../components/guide/GuideSummaryCard';
import { GuideVoiceControls, type GuideVoiceMode } from '../components/guide/GuideVoiceControls';
import { WorldAmbientCanvas } from '../components/world/WorldAmbientCanvas';
import { playDreamSpeech, stopDreamSpeech } from '../utils/dreamAudio';

interface GuideScreenProps {
  artwork: GalleryArtwork;
  onBackToGallery: () => void;
  onBackToWorld: () => void;
}

const MAX_INPUT_CHARS = 1500;
const VOICE_MODE_STORAGE_KEY = 'altered_guide_voice_mode';
const OPENING_GUIDE_QUESTION =
  'Proč právě tento obraz? Co tě na něm přitahuje — nebo možná naopak odpuzuje?';

function readSavedVoiceMode(): GuideVoiceMode {
  try {
    const raw = window.sessionStorage.getItem(VOICE_MODE_STORAGE_KEY);
    if (raw === 'female' || raw === 'male' || raw === 'off') return raw;
  } catch {
    // Ignore storage access errors in restricted iframes
  }
  return 'off';
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * Interactive ALTERED reflection guide connected to server-side Gemini chat
 * and natural Gemini TTS voices with a delicate dreamlike echo.
 * Displays both the selected artwork and the living misty lakeside guide scene.
 */
export function GuideScreen({
  artwork,
  onBackToGallery,
  onBackToWorld,
}: GuideScreenProps) {
  const [messages, setMessages] = useState<GuideMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [lastFailedMessages, setLastFailedMessages] = useState<GuideMessage[] | null>(null);
  const [suggestSummary, setSuggestSummary] = useState(false);
  const [summary, setSummary] = useState<GuideSummary | null>(null);

  const [voiceMode, setVoiceMode] = useState<GuideVoiceMode>(() => readSavedVoiceMode());
  const [lastPickedVoice, setLastPickedVoice] = useState<'female' | 'male'>(() => {
    const saved = readSavedVoiceMode();
    return saved === 'male' ? 'male' : 'female';
  });
  const [synthesizingMsgId, setSynthesizingMsgId] = useState<string | null>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const didInitRef = useRef<string | null>(null);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const audioCacheRef = useRef<Map<string, string>>(new Map());
  const voiceModeRef = useRef<GuideVoiceMode>(voiceMode);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const maxRecordTimerRef = useRef<number | null>(null);
  voiceModeRef.current = voiceMode;

  const userExchangeCount = messages.filter((m) => m.role === 'user').length;
  const isGuideAlive = isGenerating || Boolean(playingMsgId) || Boolean(synthesizingMsgId);

  const releaseMicrophone = useCallback(() => {
    if (maxRecordTimerRef.current !== null) {
      window.clearTimeout(maxRecordTimerRef.current);
      maxRecordTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  useEffect(() => {
    const el = messagesScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [messages, isGenerating]);

  // Stop any playing voice & release microphone cleanly on unmount
  useEffect(() => {
    return () => {
      stopDreamSpeech();
      releaseMicrophone();
    };
  }, [releaseMicrophone]);

  const handleStopSpeech = useCallback(() => {
    stopDreamSpeech();
    setPlayingMsgId(null);
    setSynthesizingMsgId(null);
  }, []);

  const handleToggleRecording = useCallback(async () => {
    if (isTranscribing) return;

    // Stop active recording -> triggers onstop transcription
    if (isRecording && mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        releaseMicrophone();
        setIsRecording(false);
      }
      return;
    }

    handleStopSpeech();
    setVoiceError(null);

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Tento prohlížeč nepodporuje nahrávání z mikrofonu.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
        'audio/ogg',
      ];
      const chosenType =
        candidateTypes.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';

      const recorder = chosenType
        ? new MediaRecorder(stream, { mimeType: chosenType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const chunks = audioChunksRef.current;
        const mime = recorder.mimeType || chosenType || 'audio/webm';
        releaseMicrophone();
        setIsRecording(false);

        if (chunks.length === 0) return;
        const blob = new Blob(chunks, { type: mime });
        if (blob.size < 400) {
          setVoiceError('Nahrávka byla příliš krátká. Zkus to prosím znovu.');
          return;
        }

        setIsTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const comma = result.indexOf(',');
              resolve(comma >= 0 ? result.slice(comma + 1) : result);
            };
            reader.onerror = () => reject(new Error('READ_FAILED'));
            reader.readAsDataURL(blob);
          });

          const response = await fetch('/api/guide/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType: mime }),
          });

          const payload = (await response.json().catch(() => ({}))) as {
            transcript?: string;
            error?: string;
          };

          if (!response.ok) {
            throw new Error(payload.error || 'Nepodařilo se přepsat hlasový vstup.');
          }

          const text = payload.transcript?.trim() ?? '';
          if (!text) {
            setVoiceError('Nebyla rozpoznána žádná srozumitelná řeč. Zkus prosím mluvit blíž k mikrofonu.');
            return;
          }

          setDraft((prev) => {
            const combined = prev.trim() ? `${prev.trim()} ${text}` : text;
            return combined.slice(0, MAX_INPUT_CHARS);
          });
          window.setTimeout(() => {
            if (textareaRef.current) {
              textareaRef.current.style.height = 'auto';
              textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 148)}px`;
              textareaRef.current.focus();
            }
          }, 0);
        } catch (err) {
          setVoiceError(
            err instanceof Error ? err.message : 'Nepodařilo se přepsat hlasový vstup.'
          );
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);

      // Gentle 90s auto-stop cap
      maxRecordTimerRef.current = window.setTimeout(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
      }, 90_000);
    } catch {
      releaseMicrophone();
      setIsRecording(false);
      setVoiceError(
        'Přístup k mikrofonu není povolený. Povol prosím mikrofon v nastavení prohlížeče a zkus to znovu.'
      );
    }
  }, [handleStopSpeech, isRecording, isTranscribing, releaseMicrophone]);

  const speakMessage = useCallback(
    async (msg: GuideMessage, targetVoice: 'female' | 'male') => {
      stopDreamSpeech();
      setVoiceError(null);
      setPlayingMsgId(null);

      const cacheKey = `${msg.id}:${targetVoice}`;
      const cached = audioCacheRef.current.get(cacheKey);
      if (cached) {
        try {
          setPlayingMsgId(msg.id);
          await playDreamSpeech(cached, () => {
            setPlayingMsgId((prev) => (prev === msg.id ? null : prev));
          });
        } catch {
          setPlayingMsgId(null);
          setVoiceError('Nepodařilo se přehrát hlas v tomto prohlížeči.');
        }
        return;
      }

      setSynthesizingMsgId(msg.id);
      try {
        const response = await fetch('/api/guide/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: msg.text, voice: targetVoice }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          audioBase64?: string;
          error?: string;
        };

        if (!response.ok || !payload.audioBase64) {
          throw new Error(payload.error || 'Hlas se momentálně nepodařilo vytvořit.');
        }

        audioCacheRef.current.set(cacheKey, payload.audioBase64);
        setSynthesizingMsgId(null);
        setPlayingMsgId(msg.id);

        await playDreamSpeech(payload.audioBase64, () => {
          setPlayingMsgId((prev) => (prev === msg.id ? null : prev));
        });
      } catch (err) {
        setSynthesizingMsgId(null);
        setPlayingMsgId(null);
        setVoiceError(
          err instanceof Error ? err.message : 'Hlas se momentálně nepodařilo přehrát.'
        );
      }
    },
    []
  );

  const handleChangeVoiceMode = useCallback(
    (nextMode: GuideVoiceMode) => {
      setVoiceMode(nextMode);
      setVoiceError(null);
      try {
        window.sessionStorage.setItem(VOICE_MODE_STORAGE_KEY, nextMode);
      } catch {
        // Ignore storage errors
      }

      if (nextMode === 'off') {
        handleStopSpeech();
        return;
      }

      setLastPickedVoice(nextMode);
      const lastGuideMsg = [...messages].reverse().find((m) => m.role === 'assistant');
      if (lastGuideMsg) {
        void speakMessage(lastGuideMsg, nextMode);
      }
    },
    [handleStopSpeech, messages, speakMessage]
  );

  const requestGuideReply = useCallback(
    async (history: GuideMessage[]) => {
      setIsGenerating(true);
      setErrorMessage(null);
      setLastFailedMessages(null);

      try {
        const response = await fetch('/api/guide/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            artworkId: artwork.id,
            messages: history.map((m) => ({ role: m.role, text: m.text })),
          }),
        });

        const payload = (await response.json().catch(() => ({}))) as {
          reply?: string;
          suggestSummary?: boolean;
          error?: string;
        };

        if (!response.ok || !payload.reply) {
          throw new Error(
            payload.error || 'Nepodařilo se získat odpověď průvodce ALTERED.'
          );
        }

        const assistantMessage: GuideMessage = {
          id: makeId('altered'),
          role: 'assistant',
          text: payload.reply,
        };

        setMessages([...history, assistantMessage]);
        if (payload.suggestSummary) {
          setSuggestSummary(true);
        }

        // Auto-speak new reply with subtle dreamlike echo if a voice is selected
        if (voiceModeRef.current === 'female' || voiceModeRef.current === 'male') {
          void speakMessage(assistantMessage, voiceModeRef.current);
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Nepodařilo se spojit s průvodcem ALTERED. Zkus to prosím znovu.';
        setErrorMessage(message);
        setLastFailedMessages(history);
      } finally {
        setIsGenerating(false);
      }
    },
    [artwork.id, speakMessage]
  );

  // Display the required opening question immediately (0ms) and speak it if a voice is active
  useEffect(() => {
    if (didInitRef.current === artwork.id) return;
    didInitRef.current = artwork.id;
    audioCacheRef.current.clear();
    handleStopSpeech();

    const openingMsg: GuideMessage = {
      id: makeId('altered-open'),
      role: 'assistant',
      text: OPENING_GUIDE_QUESTION,
    };

    setMessages([openingMsg]);
    setSummary(null);
    setSuggestSummary(false);
    setErrorMessage(null);
    setVoiceError(null);
    setLastFailedMessages(null);

    if (voiceModeRef.current === 'female' || voiceModeRef.current === 'male') {
      void speakMessage(openingMsg, voiceModeRef.current);
    }
  }, [artwork.id, handleStopSpeech, speakMessage]);

  const handleSend = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isGenerating || isSummarizing) return;

    handleStopSpeech();

    const userMsg: GuideMessage = {
      id: makeId('user'),
      role: 'user',
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setDraft('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    void requestGuideReply(nextHistory);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleRetry = () => {
    if (!lastFailedMessages || isGenerating) return;
    void requestGuideReply(lastFailedMessages);
  };

  const handleEndAndSummarize = async () => {
    if (isGenerating || isSummarizing) return;
    handleStopSpeech();

    if (userExchangeCount === 0) {
      onBackToGallery();
      return;
    }

    setIsSummarizing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/guide/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artworkId: artwork.id,
          messages: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        summary?: GuideSummary;
        error?: string;
      };

      if (!response.ok || !payload.summary) {
        throw new Error(payload.error || 'Nepodařilo se vytvořit shrnutí rozhovoru.');
      }

      setSummary(payload.summary);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Nepodařilo se vytvořit shrnutí rozhovoru. Zkus to prosím znovu.'
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleRestart = () => {
    handleStopSpeech();
    audioCacheRef.current.clear();
    const openingMsg: GuideMessage = {
      id: makeId('altered-open'),
      role: 'assistant',
      text: OPENING_GUIDE_QUESTION,
    };
    setSummary(null);
    setMessages([openingMsg]);
    setDraft('');
    setSuggestSummary(false);
    setErrorMessage(null);
    setVoiceError(null);
    setLastFailedMessages(null);
    if (voiceModeRef.current === 'female' || voiceModeRef.current === 'male') {
      void speakMessage(openingMsg, voiceModeRef.current);
    }
  };

  return (
    <div className="world-page-enter relative flex h-dvh w-screen flex-col overflow-hidden bg-[#08091b] text-[#f3efe6]">
      {/* Deep indigo cosmos backdrop matching ALTERED */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="world-bg-drift absolute -inset-10"
          style={{
            background:
              'linear-gradient(180deg, #07081a 0%, #100e2c 36%, #0c1328 70%, #08091c 100%)',
          }}
        />
        <div
          className="world-nebula-a absolute -left-24 top-[10%] h-[480px] w-[480px] rounded-full sm:h-[640px] sm:w-[640px]"
          style={{
            background:
              'radial-gradient(circle, rgba(148, 74, 178, 0.2) 0%, rgba(74, 40, 126, 0.09) 46%, transparent 72%)',
          }}
        />
        <div
          className="world-nebula-b absolute -right-24 top-[38%] h-[460px] w-[460px] rounded-full sm:h-[620px] sm:w-[620px]"
          style={{
            background:
              'radial-gradient(circle, rgba(46, 196, 190, 0.16) 0%, rgba(28, 78, 126, 0.09) 46%, transparent 72%)',
          }}
        />
      </div>

      <WorldAmbientCanvas />

      {/* Minimal pinned 3-zone top bar */}
      <header className="relative z-30 shrink-0 border-b border-[#e5c685]/14 bg-[#090a20]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-2.5 sm:px-8 sm:py-3">
          <button
            type="button"
            onClick={() => {
              handleStopSpeech();
              onBackToWorld();
            }}
            className="font-display text-[1.18rem] sm:text-[1.28rem] font-normal tracking-[0.28em] text-[#f5f0e6] transition-colors hover:text-[#edd39b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
          >
            ALTERED
          </button>

          <span className="hidden sm:inline font-sans text-[0.74rem] tracking-[0.18em] text-[#c8cee0]">
            Rozhovor s průvodcem
          </span>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                handleStopSpeech();
                onBackToGallery();
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#dfc184]/45 bg-[#121536]/72 px-3 py-1.5 font-sans text-[0.72rem] font-medium tracking-[0.12em] text-[#f2e2be] transition-all hover:border-[#dfc184] hover:bg-[#1a1e4d] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Galerie
            </button>
          </div>
        </div>
      </header>

      {summary ? (
        <main className="world-scroll relative z-10 min-h-0 flex-1 overflow-y-auto px-4 pb-12 pt-6 sm:px-8 sm:pt-8">
          <div className="mx-auto w-full max-w-[1280px]">
            <GuideSummaryCard
              artwork={artwork}
              summary={summary}
              onContinueDialogue={() => setSummary(null)}
              onRestart={handleRestart}
              onBackToGallery={() => {
                handleStopSpeech();
                onBackToGallery();
              }}
            />

            <footer className="mt-12 border-t border-white/10 pt-6 text-center">
              <p className="font-sans text-[0.8rem] font-light text-[#aeb7d0]/82">
                ALTERED je nástroj sebereflexe a nenahrazuje psychoterapii.
              </p>
            </footer>
          </div>
        </main>
      ) : (
        <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[1120px] flex-1 flex-col gap-2 px-3 pb-2 pt-2 sm:gap-2.5 sm:px-6 sm:pb-3 sm:pt-3">
          {/* Pinned 50 / 50 visual stage: stays permanently visible above the scrolling chat */}
          <div className="mx-auto grid w-full max-w-[min(100%,calc(31dvh*8/3))] shrink-0 grid-cols-2 gap-2 sm:gap-4">
            <div className="overflow-hidden rounded-[2px] border border-[#e5c685]/24 bg-[#0a0b20] shadow-[0_14px_40px_rgba(4,5,16,0.68)]">
              <ArtworkFrame artwork={artwork} />
            </div>

            <div className="overflow-hidden rounded-[2px] border border-[#e5c685]/24 bg-[#0a0b20] shadow-[0_14px_40px_rgba(4,5,16,0.68)]">
              <GuidePortalAvatar isActive={isGuideAlive} isSpeaking={Boolean(playingMsgId)} />
            </div>
          </div>

          {/* Pinned voice & microphone bar directly beneath the artwork & living guide */}
          <GuideVoiceControls
            voiceMode={voiceMode}
            onChangeVoiceMode={handleChangeVoiceMode}
            isSpeaking={Boolean(playingMsgId)}
            isSynthesizing={Boolean(synthesizingMsgId)}
            onStopSpeech={handleStopSpeech}
            isRecording={isRecording}
            isTranscribing={isTranscribing}
            onToggleRecording={() => void handleToggleRecording()}
          />

          {/* Scrolling conversation container tucked underneath the pinned visual stage */}
          <section
            aria-label="Konverzace s průvodcem ALTERED"
            className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2px] border border-[#e5c685]/20 bg-[#0d0f2a]/84 shadow-[0_24px_64px_rgba(4,5,16,0.62)] backdrop-blur-sm"
          >
            {/* Compact pinned session header with gender-neutral backlit guide silhouette */}
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#e5c685]/14 bg-[#0b0e27]/92 px-3.5 py-2 sm:px-6 sm:py-2.5">
                <div className="flex items-center gap-3.5">
                  <GuideSilhouetteBadge isActive={isGuideAlive} />
                  <span className="font-sans text-[0.74rem] font-medium tracking-[0.22em] text-[#8fe0dc]">
                    ALTERED
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void handleEndAndSummarize()}
                  disabled={isGenerating || isSummarizing}
                  className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#e5c685]/35 bg-[#15183e]/70 px-3.5 py-1.5 font-sans text-[0.7rem] font-medium tracking-[0.14em] text-[#f0dec0] transition-all hover:border-[#dfc184]/80 hover:bg-[#1f2454] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
                >
                  {isSummarizing ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      Vytvářím shrnutí…
                    </>
                  ) : (
                    <>
                      <Square className="h-3 w-3" aria-hidden="true" />
                      {userExchangeCount > 0 ? 'Ukončit a zobrazit shrnutí' : 'Ukončit rozhovor'}
                    </>
                  )}
                </button>
              </div>

              {/* Conversation stream — scrolls smoothly underneath the pinned artwork & guide */}
              <div
                ref={messagesScrollRef}
                aria-live="polite"
                className="world-scroll min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, transparent 0%, black 18px, black 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, transparent 0%, black 18px, black 100%)',
                }}
              >
                {messages.map((msg) => {
                  const isGuide = msg.role === 'assistant';
                  const isMsgPlaying = playingMsgId === msg.id;
                  const isMsgSynth = synthesizingMsgId === msg.id;
                  const playbackVoice =
                    voiceMode === 'female' || voiceMode === 'male' ? voiceMode : lastPickedVoice;

                  return (
                    <div
                      key={msg.id}
                      className={`world-msg-enter flex flex-col ${
                        isGuide ? 'items-start' : 'items-end'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center gap-2.5">
                        <span
                          className={`font-sans text-[0.68rem] font-medium tracking-[0.2em] ${
                            isGuide ? 'text-[#7fdcd7]' : 'text-[#dfc184]'
                          }`}
                        >
                          {isGuide ? 'ALTERED' : 'TY'}
                        </span>

                        {isGuide && (
                          <button
                            type="button"
                            onClick={() => {
                              if (isMsgPlaying) {
                                handleStopSpeech();
                              } else {
                                void speakMessage(msg, playbackVoice);
                              }
                            }}
                            disabled={isMsgSynth}
                            aria-label={isMsgPlaying ? 'Zastavit přehrávání' : 'Přehrát zprávu hlasem'}
                            title={isMsgPlaying ? 'Zastavit' : 'Přehrát hlasem'}
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full border transition-colors cursor-pointer disabled:cursor-wait ${
                              isMsgPlaying
                                ? 'border-[#f4cf86]/75 bg-[#2a2550] text-[#fae6bb]'
                                : 'border-white/14 bg-[#14183a]/70 text-[#aeb8d2] hover:border-[#dfc184]/60 hover:text-[#fae6bb]'
                            }`}
                          >
                            {isMsgSynth ? (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            ) : isMsgPlaying ? (
                              <VolumeX className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Volume2 className="h-3 w-3" aria-hidden="true" />
                            )}
                          </button>
                        )}
                      </div>

                      <div
                        className={`max-w-[92%] rounded-[2px] px-4 py-3 sm:px-5 sm:py-3.5 ${
                          isGuide
                            ? 'border-l border-[#7fdcd7]/45 bg-[#111534]/72 font-display text-[1.16rem] sm:text-[1.24rem] font-normal leading-[1.55] text-[#f3efe6]'
                            : 'border border-[#dfc184]/25 bg-[#1a183b]/72 font-sans text-[0.94rem] sm:text-[0.97rem] font-light leading-[1.68] text-[#ebe6f2]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    </div>
                  );
                })}

                {/* Calm generating indicator */}
                {isGenerating && (
                  <div
                    role="status"
                    className="world-msg-enter flex flex-col items-start"
                  >
                    <span className="mb-1.5 font-sans text-[0.68rem] font-medium tracking-[0.2em] text-[#7fdcd7]">
                      ALTERED
                    </span>
                    <div className="inline-flex items-center gap-2.5 border-l border-[#7fdcd7]/45 bg-[#111534]/60 px-4 py-3 font-sans text-[0.88rem] font-light text-[#b9c6e0]">
                      <Loader2 className="h-4 w-4 animate-spin text-[#7fdcd7]" aria-hidden="true" />
                      <span>Průvodce přemýšlí…</span>
                    </div>
                  </div>
                )}

                {/* Gentle optional invitation after ~8 exchanges */}
                {suggestSummary && !isGenerating && !errorMessage && (
                  <div className="world-msg-enter flex flex-col items-start justify-between gap-3 rounded-[2px] border border-[#e5c685]/22 bg-[#14173c]/65 px-4 py-3.5 sm:flex-row sm:items-center">
                    <p className="font-sans text-[0.84rem] font-light leading-[1.55] text-[#dbe0ef]">
                      Můžeš pokračovat dál, nebo rozhovor v tuto chvíli uzavřít a zobrazit si
                      krátké shrnutí.
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleEndAndSummarize()}
                      className="inline-flex min-h-[38px] items-center justify-center border border-[#dfc184]/60 bg-[#1a1e4d]/85 px-4 py-1.5 font-sans text-[0.72rem] font-medium tracking-[0.14em] text-[#f6e8c7] transition-colors hover:border-[#dfc184] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
                    >
                      Zobrazit shrnutí
                    </button>
                  </div>
                )}

                {/* Voice playback error */}
                {voiceError && (
                  <div
                    role="alert"
                    className="world-msg-enter flex items-start gap-2.5 rounded-[2px] border border-[#e39f8a]/35 bg-[#261624]/70 px-4 py-3 font-sans text-[0.84rem] font-light text-[#f5d8cf]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f0a590]" aria-hidden="true" />
                    <span>{voiceError}</span>
                  </div>
                )}

                {/* Connection / API error state with explicit retry */}
                {errorMessage && (
                  <div
                    role="alert"
                    className="world-msg-enter flex flex-col gap-3 rounded-[2px] border border-[#e39f8a]/40 bg-[#2a1624]/75 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-2.5 font-sans text-[0.88rem] font-light leading-[1.55] text-[#f6d9d0]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#f0a590]" aria-hidden="true" />
                      <span>{errorMessage}</span>
                    </div>
                    {lastFailedMessages && (
                      <button
                        type="button"
                        onClick={handleRetry}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-[#f0a590]/60 bg-[#3a1f32]/85 px-4 py-1.5 font-sans text-[0.74rem] font-medium tracking-[0.12em] text-[#fbe4dd] transition-colors hover:border-[#f8c2b2] hover:text-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0a590]/80"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Zkusit znovu
                      </button>
                    )}
                  </div>
                )}

              </div>

              {/* Pinned reply composer */}
              <form
                onSubmit={handleSend}
                className="shrink-0 border-t border-[#e5c685]/16 bg-[#0a0c24]/92 px-3 py-2.5 sm:px-5 sm:py-3"
              >
                <div className="flex items-end gap-2.5 sm:gap-3">
                  <textarea
                    ref={textareaRef}
                    value={draft}
                    onChange={(e) => {
                      const val = e.target.value.slice(0, MAX_INPUT_CHARS);
                      setDraft(val);
                      e.target.style.height = 'auto';
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
                    }}
                    onKeyDown={handleKeyDown}
                    disabled={isGenerating || isSummarizing}
                    rows={1}
                    placeholder="Napiš svou odpověď…"
                    aria-label="Tvoje odpověď průvodci ALTERED"
                    className="min-h-[44px] flex-1 resize-none rounded-[2px] border border-[#e5c685]/28 bg-[#121536]/82 px-3.5 py-2.5 font-sans text-[0.94rem] font-light leading-[1.5] text-[#f3efe6] placeholder:text-[#98a2bf]/72 focus:border-[#dfc184]/75 focus:outline-none focus:ring-1 focus:ring-[#dfc184]/55 disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={!draft.trim() || isGenerating || isSummarizing}
                    aria-label="Odeslat odpověď"
                    className="inline-flex h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[2px] border border-[#dfc184]/70 bg-[#1a1e4d]/88 px-3.5 sm:px-4 font-sans text-[0.74rem] font-medium tracking-[0.16em] text-[#f7e8c8] transition-all hover:border-[#f2d699] hover:bg-[#252a68] hover:text-white disabled:border-white/15 disabled:bg-[#131636]/60 disabled:text-[#8e98b5] disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfc184]/80"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Odeslat</span>
                  </button>
                </div>

                <p className="mt-1.5 text-center font-sans text-[0.68rem] font-light leading-[1.35] text-[#9ca6c2]/78 sm:text-left">
                  Odpovědi se bez souhlasu neukládají. ALTERED je nástroj sebereflexe a nenahrazuje psychoterapii.
                </p>
              </form>
            </section>
        </main>
      )}
    </div>
  );
}
