import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Check,
  Loader2,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import worldMirrorImg from '../assets/images/world_mirror_beyond_v3_1797736283687.jpg';
import {
  GuideVoiceControls,
  type GuideVoiceMode,
} from '../components/guide/GuideVoiceControls';
import { MirrorImprintCard } from '../components/mirror/MirrorImprintCard';
import {
  MirrorSpaceDrawer,
  type MirrorSpaceTab,
} from '../components/mirror/MirrorSpaceDrawer';
import {
  MIRROR_CHAMBERS,
  MIRROR_MAX_TTS_PER_CHAMBER,
  MIRROR_MAX_USER_TURNS,
  MIRROR_STIMULI,
  type MirrorChamberId,
  type MirrorImprint,
  type MirrorJourneyState,
  type MirrorMessage,
} from '../types/mirror';
import {
  getCachedDreamAudio,
  playDreamSpeech,
  setCachedDreamAudio,
  stopDreamSpeech,
} from '../utils/dreamAudio';
import {
  clearMirrorState,
  loadMirrorState,
  saveMirrorState,
} from '../utils/mirrorStorage';

interface MirrorJourneyScreenProps {
  onBack: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function chooseSupportedMimeType(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return '';
}

function buildContextPayload(state: MirrorJourneyState, activeChamber: MirrorChamberId) {
  const previousChambersSummary = MIRROR_CHAMBERS.filter((c) => c.id < activeChamber).map((c) => ({
    chamberId: c.id,
    transcript: state.chambers[c.id].messages
      .slice(-10)
      .map((m) => ({ role: m.role, text: m.text })),
  }));

  return {
    selectedStimulus: state.selectedStimulus,
    anchorQuote: state.anchorQuote,
    chosenRole: state.chosenRole,
    angles: state.angles,
    chosenAngleKey: state.chosenAngleKey,
    angleReflection: state.angleReflection,
    insights: state.insights.slice(-10).map((i) => i.text),
    notes: state.notes.slice(-6).map((n) => n.text),
    previousChambersSummary,
  };
}

export function MirrorJourneyScreen({ onBack }: MirrorJourneyScreenProps) {
  const [state, setState] = useState<MirrorJourneyState>(() => loadMirrorState());
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Voice playback & microphone dictation
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaChunksRef = useRef<Blob[]>([]);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // Private space drawer
  const [spaceOpen, setSpaceOpen] = useState(false);
  const [spaceInitialTab, setSpaceInitialTab] = useState<MirrorSpaceTab>('progress');

  // Chamber-specific action panels
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [anchorDraft, setAnchorDraft] = useState(state.anchorQuote);
  const [roleNameDraft, setRoleNameDraft] = useState(state.chosenRole.name);
  const [roleProtectsDraft, setRoleProtectsDraft] = useState(state.chosenRole.protects);
  const [roleCostsDraft, setRoleCostsDraft] = useState(state.chosenRole.costs);
  const [angleReflectionDraft, setAngleReflectionDraft] = useState(state.angleReflection);
  const [isGeneratingAngles, setIsGeneratingAngles] = useState(false);
  const [isGeneratingImprint, setIsGeneratingImprint] = useState(false);

  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const activeChamber = state.activeChamber;
  const chamberMeta = MIRROR_CHAMBERS[activeChamber - 1];
  const chamberState = state.chambers[activeChamber];

  // Persist every meaningful state change cleanly in localStorage
  useEffect(() => {
    saveMirrorState(state);
  }, [state]);

  // Keep chamber decision drafts synced when switching/resetting state
  useEffect(() => {
    setAnchorDraft(state.anchorQuote);
    setRoleNameDraft(state.chosenRole.name);
    setRoleProtectsDraft(state.chosenRole.protects);
    setRoleCostsDraft(state.chosenRole.costs);
    setAngleReflectionDraft(state.angleReflection);
  }, [
    state.anchorQuote,
    state.chosenRole.name,
    state.chosenRole.protects,
    state.chosenRole.costs,
    state.angleReflection,
  ]);

  // Clean up audio & mic on unmount
  useEffect(() => {
    return () => {
      stopDreamSpeech();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // Ignore stop errors
        }
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // Scroll smoothly inside the dialogue container on new messages
  useEffect(() => {
    if (!state.started) return;
    const el = messagesScrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }, [chamberState.messages.length, isSending, state.started, activeChamber]);

  const speakText = async (text: string, voiceOverride?: GuideVoiceMode) => {
    const mode = voiceOverride ?? state.voiceMode;
    if (mode === 'off') return;
    const cleanText = text.trim();
    if (!cleanText) return;

    const cached = getCachedDreamAudio(mode, cleanText);
    if (cached) {
      try {
        setIsSpeaking(true);
        await playDreamSpeech(cached, () => setIsSpeaking(false));
      } catch {
        setIsSpeaking(false);
      }
      return;
    }

    // Fair per-chamber cap for fresh TTS syntheses (cached replays remain free)
    if (chamberState.ttsCallsUsed >= MIRROR_MAX_TTS_PER_CHAMBER) {
      setErrorText('Pro tuto komnatu jsi využil/a hlasový limit. Starší zprávy lze stále přehrát z paměti nebo pokračovat textem.');
      return;
    }

    setErrorText(null);
    setIsSynthesizing(true);
    try {
      const response = await fetch('/api/guide/speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleanText, voice: mode }),
      });
      const data = (await response.json()) as { audioBase64?: string; error?: string };
      if (!response.ok || !data.audioBase64) {
        throw new Error(data.error || 'Hlas se nepodařilo načíst.');
      }

      setCachedDreamAudio(mode, cleanText, data.audioBase64);
      setState((prev) => ({
        ...prev,
        chambers: {
          ...prev.chambers,
          [prev.activeChamber]: {
            ...prev.chambers[prev.activeChamber],
            ttsCallsUsed: prev.chambers[prev.activeChamber].ttsCallsUsed + 1,
          },
        },
      }));
      setIsSynthesizing(false);
      setIsSpeaking(true);
      await playDreamSpeech(data.audioBase64, () => setIsSpeaking(false));
    } catch (err) {
      setIsSynthesizing(false);
      setIsSpeaking(false);
      setErrorText(err instanceof Error ? err.message : 'Hlas se nepodařilo přehrát.');
    }
  };

  const handleStopSpeech = () => {
    stopDreamSpeech();
    setIsSpeaking(false);
    setIsSynthesizing(false);
  };

  const handleChangeVoiceMode = (mode: GuideVoiceMode) => {
    setState((prev) => ({ ...prev, voiceMode: mode }));
    if (mode === 'off') {
      handleStopSpeech();
    }
  };

  const handleToggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorText('Tento prohlížeč nepodporuje mikrofon. Můžeš svou odpověď napsat.');
      return;
    }

    setErrorText(null);
    handleStopSpeech();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = chooseSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      mediaChunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) mediaChunksRef.current.push(event.data);
      };

      recorder.onstop = async () => {
        setIsRecording(false);
        mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;

        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(mediaChunksRef.current, { type: blobType });
        if (blob.size < 400) return;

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
            body: JSON.stringify({ mimeType: blobType, audioBase64: base64 }),
          });
          const data = (await response.json()) as { transcript?: string; error?: string };
          if (!response.ok || !data.transcript) {
            throw new Error(data.error || 'Nahrávku se nepodařilo přepsat.');
          }
          setState((prev) => {
            const currentDraft = prev.chambers[prev.activeChamber].draft;
            const nextDraft = currentDraft
              ? `${currentDraft.trim()} ${data.transcript!.trim()}`
              : data.transcript!.trim();
            return {
              ...prev,
              chambers: {
                ...prev.chambers,
                [prev.activeChamber]: {
                  ...prev.chambers[prev.activeChamber],
                  draft: nextDraft.slice(0, 1500),
                },
              },
            };
          });
        } catch (err) {
          setErrorText(err instanceof Error ? err.message : 'Přepis hlasu se nezdařil.');
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorText('Přístup k mikrofonu byl odmítnut nebo není dostupný.');
    }
  };

  const handleStartJourney = () => {
    setState((prev) => {
      const opening = prev.chambers[1].messages[0];
      const next = { ...prev, started: true };
      if (opening && prev.voiceMode !== 'off') {
        window.setTimeout(() => {
          void speakText(opening.text, prev.voiceMode);
        }, 250);
      }
      return next;
    });
  };

  const handleSendMessage = async () => {
    const trimmed = chamberState.draft.trim();
    if (!trimmed || isSending) return;
    if (chamberState.userTurnCount >= MIRROR_MAX_USER_TURNS) {
      setErrorText('V této komnatě jsi dosáhl/a závěrečné výměny. Ulož si své zjištění a posuň se dál.');
      return;
    }

    setErrorText(null);
    handleStopSpeech();

    const userMsg: MirrorMessage = {
      id: makeId('u'),
      role: 'user',
      text: trimmed,
      createdAt: Date.now(),
    };
    const nextMessages = [...chamberState.messages, userMsg];

    setState((prev) => ({
      ...prev,
      chambers: {
        ...prev.chambers,
        [prev.activeChamber]: {
          ...prev.chambers[prev.activeChamber],
          messages: nextMessages,
          draft: '',
          userTurnCount: prev.chambers[prev.activeChamber].userTurnCount + 1,
        },
      },
    }));

    setIsSending(true);
    try {
      const response = await fetch('/api/mirror/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chamberId: activeChamber,
          messages: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          context: buildContextPayload(state, activeChamber),
        }),
      });
      const data = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Průvodce teď neodpověděl.');
      }

      const assistantMsg: MirrorMessage = {
        id: makeId('a'),
        role: 'assistant',
        text: data.reply,
        createdAt: Date.now(),
      };

      setState((prev) => ({
        ...prev,
        chambers: {
          ...prev.chambers,
          [activeChamber]: {
            ...prev.chambers[activeChamber],
            messages: [...prev.chambers[activeChamber].messages, assistantMsg],
          },
        },
      }));

      if (state.voiceMode !== 'off') {
        void speakText(assistantMsg.text, state.voiceMode);
      }
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Spojení s průvodcem selhalo.');
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleInsight = (msg: MirrorMessage) => {
    setState((prev) => {
      const existing = prev.insights.find((i) => i.text === msg.text);
      if (existing) {
        return { ...prev, insights: prev.insights.filter((i) => i.id !== existing.id) };
      }
      return {
        ...prev,
        insights: [
          ...prev.insights,
          {
            id: makeId('ins'),
            chamberId: prev.activeChamber,
            text: msg.text.slice(0, 380),
            source: msg.role,
            createdAt: Date.now(),
          },
        ],
      };
    });
  };

  const handleJumpToChamber = (target: MirrorChamberId) => {
    handleStopSpeech();
    setErrorText(null);
    setDecisionOpen(false);
    setState((prev) => ({ ...prev, activeChamber: target }));
  };

  const handleCompleteChamber1 = () => {
    const clean = anchorDraft.trim();
    setState((prev) => ({
      ...prev,
      anchorQuote: clean,
      activeChamber: 2,
      chambers: {
        ...prev.chambers,
        1: { ...prev.chambers[1], completed: true },
      },
    }));
    setDecisionOpen(false);
    setErrorText(null);
  };

  const handleCompleteChamber2 = () => {
    setState((prev) => ({
      ...prev,
      chosenRole: {
        name: roleNameDraft.trim(),
        protects: roleProtectsDraft.trim(),
        costs: roleCostsDraft.trim(),
      },
      activeChamber: 3,
      chambers: {
        ...prev.chambers,
        2: { ...prev.chambers[2], completed: true },
      },
    }));
    setDecisionOpen(false);
    setErrorText(null);
  };

  const handleGenerateAngles = async () => {
    setErrorText(null);
    setIsGeneratingAngles(true);
    try {
      const response = await fetch('/api/mirror/angles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chamberState.messages.map((m) => ({ role: m.role, text: m.text })),
          context: buildContextPayload(state, 3),
        }),
      });
      const data = (await response.json()) as {
        angles?: { protector: string; underGlass: string; witness: string };
        error?: string;
      };
      if (!response.ok || !data.angles) {
        throw new Error(data.error || 'Tři odrazy se nepodařilo připravit.');
      }
      setState((prev) => ({ ...prev, angles: data.angles! }));
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Tři odrazy se nepodařilo vytvořit.');
    } finally {
      setIsGeneratingAngles(false);
    }
  };

  const handleCompleteChamber3 = () => {
    setState((prev) => ({
      ...prev,
      angleReflection: angleReflectionDraft.trim(),
      activeChamber: 4,
      chambers: {
        ...prev.chambers,
        3: { ...prev.chambers[3], completed: true },
      },
    }));
    setDecisionOpen(false);
    setErrorText(null);
  };

  const handleGenerateImprint = async () => {
    setErrorText(null);
    setIsGeneratingImprint(true);
    try {
      const response = await fetch('/api/mirror/imprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: chamberState.messages.map((m) => ({ role: m.role, text: m.text })),
          context: buildContextPayload(state, 4),
        }),
      });
      const data = (await response.json()) as {
        imprint?: Omit<MirrorImprint, 'createdAt'>;
        error?: string;
      };
      if (!response.ok || !data.imprint) {
        throw new Error(data.error || 'Osobní otisk se nepodařilo složit.');
      }
      setState((prev) => ({
        ...prev,
        imprint: { ...data.imprint!, createdAt: Date.now() },
        chambers: {
          ...prev.chambers,
          4: { ...prev.chambers[4], completed: true },
        },
      }));
    } catch (err) {
      setErrorText(err instanceof Error ? err.message : 'Osobní otisk se nepodařilo vytvořit.');
    } finally {
      setIsGeneratingImprint(false);
    }
  };

  const openSpaceTab = (tab: MirrorSpaceTab) => {
    setSpaceInitialTab(tab);
    setSpaceOpen(true);
  };

  // --- THRESHOLD ENTRY SCREEN (before starting Chamber I) ---
  if (!state.started) {
    return (
      <div className="world-scroll relative h-dvh w-screen overflow-y-auto overflow-x-hidden bg-[#08091b] text-[#f3efe6]">
        <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
          <img
            src={worldMirrorImg}
            alt=""
            className="h-full w-full object-cover object-center opacity-28"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#07081a]/75 via-[#090d22]/84 to-[#070819]/96" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-full max-w-[780px] flex-col px-5 py-6 sm:px-8 sm:py-10">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[38px] items-center gap-2 border border-[#84A1A8]/35 bg-[#0d1226]/70 px-3.5 py-1.5 font-sans text-[0.74rem] tracking-[0.12em] text-[#dce5e8] transition-colors hover:border-[#84A1A8] hover:text-white cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Zpět
            </button>
            <span className="font-sans text-[0.68rem] font-medium tracking-[0.26em] text-[#84A1A8]">
              ALTERED
            </span>
          </div>

          <div className="my-auto py-10 text-center">
            <p className="font-sans text-[0.7rem] font-medium tracking-[0.28em] text-[#84A1A8]">
              ČTYŘI NAVAZUJÍCÍ KOMNATY
            </p>
            <h1 className="mt-3 font-display text-[2.45rem] sm:text-[3.3rem] font-light tracking-[0.16em] text-[#f5f0e6]">
              SKRZE ZRCADLO
            </h1>
            <p className="mx-auto mt-3 max-w-[440px] font-display text-[1.18rem] italic leading-relaxed text-[#b2c7cc]">
              Mezi tím, kdo jsi, a tím, koho hraješ, je tenké sklo.
            </p>

            {/* Four chamber overview */}
            <div className="mt-8 grid grid-cols-2 gap-2.5 text-left sm:grid-cols-4 sm:gap-3">
              {MIRROR_CHAMBERS.map((c) => (
                <div
                  key={c.id}
                  className="rounded-[3px] border border-[#84A1A8]/24 bg-[#0d1328]/72 p-3.5 backdrop-blur-sm"
                >
                  <span className="font-sans text-[0.65rem] font-medium tracking-[0.2em] text-[#84A1A8]">
                    {c.roman}. KOMNATA
                  </span>
                  <h2 className="mt-1 font-display text-[1.12rem] text-[#f5f0e6]">{c.title}</h2>
                  <p className="mt-0.5 font-sans text-[0.72rem] font-light text-[#a8b8c1]">
                    {c.subtitle}
                  </p>
                </div>
              ))}
            </div>

            {/* Optional starting stimulus selection */}
            <div className="mt-8 text-left">
              <p className="mb-3 text-center font-sans text-[0.7rem] tracking-[0.18em] text-[#9eb4bc]">
                VOLITELNÝ PODNĚT PRO I. KOMNATU
              </p>
              <div className="space-y-2">
                {MIRROR_STIMULI.map((stim) => {
                  const selected = state.selectedStimulus === stim;
                  return (
                    <button
                      key={stim}
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          selectedStimulus: prev.selectedStimulus === stim ? '' : stim,
                        }))
                      }
                      className={`w-full rounded-[3px] border px-4 py-3 text-left font-display text-[1.06rem] italic transition-all cursor-pointer ${
                        selected
                          ? 'border-[#84A1A8]/85 bg-[#162238]/85 text-[#f7f3ec] shadow-[0_0_20px_rgba(132,161,168,0.2)]'
                          : 'border-white/12 bg-[#0d1226]/68 text-[#cdd8de] hover:border-[#84A1A8]/55'
                      }`}
                    >
                      „{stim}“
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Voice selector right at entry */}
            <div className="mt-6 text-left">
              <GuideVoiceControls
                voiceMode={state.voiceMode}
                onChangeVoiceMode={handleChangeVoiceMode}
                isSpeaking={isSpeaking}
                isSynthesizing={isSynthesizing}
                onStopSpeech={handleStopSpeech}
                isRecording={isRecording}
                isTranscribing={isTranscribing}
                onToggleRecording={handleToggleRecording}
              />
            </div>

            <div className="mt-8 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={handleStartJourney}
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 border border-[#84A1A8]/78 bg-[#142036]/88 px-9 py-3 font-sans text-[0.78rem] font-medium tracking-[0.22em] text-[#f4f1ea] transition-all hover:border-[#aac4ca] hover:bg-[#1c2d48] hover:shadow-[0_0_28px_rgba(132,161,168,0.28)] cursor-pointer"
              >
                VSTOUPIT DO I. KOMNATY
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="max-w-[30rem] font-sans text-[0.74rem] font-light text-[#92a3af]">
                Průběh se ukládá v tomto prohlížeči — můžeš kdykoli zavřít a pokračovat přesně tam, kde skončíš.
                ALTERED je nástroj sebereflexe a nenahrazuje psychoterapii.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- ACTIVE 4-CHAMBER WORKSPACE ---
  const remainingTurns = Math.max(0, MIRROR_MAX_USER_TURNS - chamberState.userTurnCount);

  return (
    <div className="relative flex h-dvh w-screen flex-col overflow-hidden bg-[#08091b] text-[#f3efe6]">
      {/* Subtle fixed mirror-hall backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
        <img
          src={worldMirrorImg}
          alt=""
          className="h-full w-full object-cover object-center opacity-16"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07091c]/90 via-[#080b1f]/92 to-[#060717]/97" />
      </div>

      {/* Top Navigation & Chamber Stepper */}
      <header className="relative z-20 shrink-0 border-b border-[#84A1A8]/18 bg-[#090d21]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-[920px] items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => {
              handleStopSpeech();
              onBack();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 border border-white/12 bg-white/5 px-2.5 py-1 font-sans text-[0.7rem] tracking-[0.08em] text-[#d6e0e5] transition-colors hover:border-[#84A1A8]/65 hover:text-white cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Zpět</span>
          </button>

          {/* 4-chamber quick stepper */}
          <nav
            aria-label="Komnaty cesty Skrze zrcadlo"
            className="flex items-center gap-1.5 sm:gap-2"
          >
            {MIRROR_CHAMBERS.map((c) => {
              const isCurrent = c.id === activeChamber;
              const isDone = state.chambers[c.id].completed;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleJumpToChamber(c.id)}
                  className={`inline-flex h-8 min-w-[36px] items-center justify-center gap-1 rounded-[2px] border px-2 font-sans text-[0.7rem] font-medium tracking-[0.12em] transition-all cursor-pointer ${
                    isCurrent
                      ? 'border-[#84A1A8]/90 bg-[#1a273d] text-[#f6f1e7] shadow-[0_0_12px_rgba(132,161,168,0.28)]'
                      : isDone
                      ? 'border-[#84A1A8]/38 bg-[#10182d]/70 text-[#b7cdd2] hover:border-[#84A1A8]/75'
                      : 'border-white/10 bg-white/4 text-[#8c9ca8] hover:border-[#84A1A8]/45 hover:text-[#dce5ea]'
                  }`}
                >
                  {isDone && !isCurrent && <Check className="h-3 w-3 text-[#84A1A8]" />}
                  <span>{c.roman}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => openSpaceTab('progress')}
            className="inline-flex min-h-[36px] items-center gap-1.5 border border-[#84A1A8]/40 bg-[#11192d]/80 px-2.5 py-1 font-sans text-[0.7rem] font-medium tracking-[0.08em] text-[#dde7ea] transition-colors hover:border-[#84A1A8] hover:text-white cursor-pointer shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#84A1A8]" />
            <span className="hidden sm:inline">Soukromý prostor</span>
            {(state.insights.length > 0 || state.notes.length > 0) && (
              <span className="h-1.5 w-1.5 rounded-full bg-[#84A1A8]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Pinned Chamber Title + Voice Controls */}
      <div className="relative z-10 mx-auto w-full max-w-[920px] shrink-0 px-3 pt-2.5 sm:px-6 sm:pt-3">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            <span className="font-sans text-[0.65rem] font-medium tracking-[0.22em] text-[#84A1A8]">
              KOMNATA {chamberMeta.roman} / IV
            </span>
            <h1 className="inline-block ml-2 font-display text-[1.28rem] sm:text-[1.45rem] font-normal text-[#f5f0e6]">
              {chamberMeta.title}{' '}
              <span className="italic text-[#a9bfc4]">· {chamberMeta.subtitle}</span>
            </h1>
          </div>
          {activeChamber === 2 && state.anchorQuote && (
            <p className="max-w-full truncate font-display text-[0.92rem] italic text-[#9eb6bc]">
              Z I.: „{state.anchorQuote}“
            </p>
          )}
          {activeChamber >= 3 && state.chosenRole.name && (
            <p className="max-w-full truncate font-sans text-[0.72rem] text-[#9eb6bc]">
              Role: {state.chosenRole.name}
            </p>
          )}
        </div>

        <GuideVoiceControls
          voiceMode={state.voiceMode}
          onChangeVoiceMode={handleChangeVoiceMode}
          isSpeaking={isSpeaking}
          isSynthesizing={isSynthesizing}
          onStopSpeech={handleStopSpeech}
          isRecording={isRecording}
          isTranscribing={isTranscribing}
          onToggleRecording={handleToggleRecording}
        />
      </div>

      {/* Scrollable Conversation Area */}
      <div
        ref={messagesScrollRef}
        className="world-scroll relative z-10 mx-auto mt-2.5 w-full max-w-[920px] flex-1 overflow-y-auto px-3 pb-4 pt-2 sm:px-6"
      >
        <div className="space-y-3.5">
          {chamberState.messages.map((msg) => {
            const isAssistant = msg.role === 'assistant';
            const isSaved = state.insights.some((i) => i.text === msg.text);
            return (
              <div
                key={msg.id}
                className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[90%] rounded-[4px] border px-4 py-3 sm:max-w-[78%] ${
                    isAssistant
                      ? 'border-[#84A1A8]/26 bg-[#0d1328]/82 text-[#ecf0f3]'
                      : 'border-white/14 bg-[#172038]/82 text-[#f6f1e7]'
                  }`}
                >
                  <p className="whitespace-pre-wrap font-sans text-[0.92rem] font-light leading-[1.72]">
                    {msg.text}
                  </p>
                  <div className="mt-2 flex items-center justify-end gap-3 border-t border-white/6 pt-1.5">
                    {isAssistant && (
                      <button
                        type="button"
                        onClick={() =>
                          void speakText(
                            msg.text,
                            state.voiceMode === 'off' ? 'female' : state.voiceMode
                          )
                        }
                        className="inline-flex items-center gap-1 font-sans text-[0.68rem] tracking-[0.06em] text-[#9bb3b9] transition-colors hover:text-[#f5f0e6] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Poslechnout</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleInsight(msg)}
                      className={`inline-flex items-center gap-1 font-sans text-[0.68rem] tracking-[0.06em] transition-colors cursor-pointer ${
                        isSaved ? 'text-[#a8ced4]' : 'text-[#8ea1ac] hover:text-[#f5f0e6]'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="h-3.5 w-3.5" />
                      ) : (
                        <Bookmark className="h-3.5 w-3.5" />
                      )}
                      <span>{isSaved ? 'Uloženo' : 'Zachytit'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {isSending && (
            <div className="flex justify-start">
              <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#84A1A8]/22 bg-[#0d1328]/72 px-4 py-2.5 font-sans text-[0.82rem] text-[#9fb7bc]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>ALTERED naslouchá…</span>
              </div>
            </div>
          )}

          {/* CHAMBER III: Three quiet inner angles */}
          {activeChamber === 3 && (
            <div className="mt-4 rounded-[4px] border border-[#84A1A8]/30 bg-[#0d1428]/82 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-sans text-[0.66rem] font-medium tracking-[0.22em] text-[#84A1A8]">
                    TŘI TICHÉ ODRAZY
                  </p>
                  <p className="mt-1 font-sans text-[0.82rem] font-light text-[#b5c3cc]">
                    Podívej se na svou situaci ze tří různých úhlů beze souzení.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleGenerateAngles()}
                  disabled={isGeneratingAngles}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/65 bg-[#152238] px-3.5 py-1.5 font-sans text-[0.73rem] font-medium tracking-[0.08em] text-[#eef3f5] transition-colors hover:border-[#84A1A8] disabled:opacity-60 cursor-pointer"
                >
                  {isGeneratingAngles ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5 text-[#84A1A8]" />
                  )}
                  <span>{state.angles ? 'Obnovit odrazy' : 'Zobrazit tři odrazy'}</span>
                </button>
              </div>

              {state.angles && (
                <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                  {(
                    [
                      { key: 'protector', label: 'Hlas, který chrání', text: state.angles.protector },
                      { key: 'underGlass', label: 'Hlas pod sklem', text: state.angles.underGlass },
                      { key: 'witness', label: 'Klidný svědek', text: state.angles.witness },
                    ] as const
                  ).map((angle) => {
                    const selected = state.chosenAngleKey === angle.key;
                    return (
                      <button
                        key={angle.key}
                        type="button"
                        onClick={() =>
                          setState((prev) => ({ ...prev, chosenAngleKey: angle.key }))
                        }
                        className={`rounded-[3px] border p-3.5 text-left transition-all cursor-pointer ${
                          selected
                            ? 'border-[#84A1A8]/90 bg-[#192841]/90 shadow-[0_0_18px_rgba(132,161,168,0.2)]'
                            : 'border-white/10 bg-[#0b1022]/75 hover:border-[#84A1A8]/50'
                        }`}
                      >
                        <p className="font-sans text-[0.66rem] font-medium tracking-[0.18em] text-[#84A1A8]">
                          {angle.label}
                        </p>
                        <p className="mt-2 font-display text-[1.02rem] italic leading-relaxed text-[#eceef0]">
                          {angle.text}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* CHAMBER IV: Final Personal Imprint Display */}
          {activeChamber === 4 && state.imprint && (
            <div className="mt-5">
              <MirrorImprintCard
                imprint={state.imprint}
                anchorQuote={state.anchorQuote}
                roleName={state.chosenRole.name}
              />
            </div>
          )}

          {/* Chamber Decision / Transition Drawer */}
          {activeChamber < 4 && (
            <div className="mt-3 rounded-[4px] border border-[#84A1A8]/24 bg-[#0d1327]/76 p-3.5 sm:p-4">
              {!decisionOpen ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-sans text-[0.76rem] font-light text-[#a8bcc3]">
                    {chamberMeta.decisionLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDecisionOpen(true)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/55 bg-[#142036] px-4 py-1.5 font-sans text-[0.72rem] font-medium tracking-[0.1em] text-[#edf3f5] transition-colors hover:border-[#84A1A8] cursor-pointer"
                  >
                    <span>
                      Uložit a přejít do {MIRROR_CHAMBERS[activeChamber]?.roman}. komnaty
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : activeChamber === 1 ? (
                <div className="space-y-3">
                  <label className="block font-sans text-[0.72rem] font-medium tracking-[0.16em] text-[#84A1A8]">
                    KLÍČOVÁ VĚTA Z I. KOMNATY (NEJPRAVDIVĚJŠÍ VĚTA PRO DALŠÍ VRSTVU)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={400}
                    value={anchorDraft}
                    onChange={(e) => setAnchorDraft(e.target.value)}
                    placeholder="Např. „Navoním klid, ale uvnitř pořád hlídám, co si ostatní myslí.“"
                    className="w-full resize-none rounded-[2px] border border-white/14 bg-[#080b1d] p-2.5 font-display text-[1.02rem] italic text-[#f5f0e6] placeholder:text-[#73828f] focus:border-[#84A1A8]/75 focus:outline-none"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDecisionOpen(false)}
                      className="rounded-[2px] border border-white/14 px-3.5 py-1.5 font-sans text-[0.72rem] text-[#b9c6cf] cursor-pointer"
                    >
                      Zatím zůstat tady
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteChamber1}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/80 bg-[#1a2942] px-4 py-1.5 font-sans text-[0.74rem] font-medium text-[#f5f0e6] cursor-pointer"
                    >
                      <span>Vstoupit do II. komnaty</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : activeChamber === 2 ? (
                <div className="space-y-3">
                  <p className="font-sans text-[0.72rem] font-medium tracking-[0.16em] text-[#84A1A8]">
                    VYBRANÁ ROLE PRO III. KOMNATU
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <input
                      type="text"
                      maxLength={160}
                      value={roleNameDraft}
                      onChange={(e) => setRoleNameDraft(e.target.value)}
                      placeholder="Název role vlastními slovy"
                      className="rounded-[2px] border border-white/14 bg-[#080b1d] px-3 py-2 font-sans text-[0.84rem] text-[#f5f0e6] placeholder:text-[#73828f] focus:border-[#84A1A8]/75 focus:outline-none"
                    />
                    <input
                      type="text"
                      maxLength={300}
                      value={roleProtectsDraft}
                      onChange={(e) => setRoleProtectsDraft(e.target.value)}
                      placeholder="Co tě tato role chrání?"
                      className="rounded-[2px] border border-white/14 bg-[#080b1d] px-3 py-2 font-sans text-[0.84rem] text-[#f5f0e6] placeholder:text-[#73828f] focus:border-[#84A1A8]/75 focus:outline-none"
                    />
                    <input
                      type="text"
                      maxLength={300}
                      value={roleCostsDraft}
                      onChange={(e) => setRoleCostsDraft(e.target.value)}
                      placeholder="Co tě stojí?"
                      className="rounded-[2px] border border-white/14 bg-[#080b1d] px-3 py-2 font-sans text-[0.84rem] text-[#f5f0e6] placeholder:text-[#73828f] focus:border-[#84A1A8]/75 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDecisionOpen(false)}
                      className="rounded-[2px] border border-white/14 px-3.5 py-1.5 font-sans text-[0.72rem] text-[#b9c6cf] cursor-pointer"
                    >
                      Zatím zůstat tady
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteChamber2}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/80 bg-[#1a2942] px-4 py-1.5 font-sans text-[0.74rem] font-medium text-[#f5f0e6] cursor-pointer"
                    >
                      <span>Vstoupit do III. komnaty</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block font-sans text-[0.72rem] font-medium tracking-[0.16em] text-[#84A1A8]">
                    TVŮJ VLASTNÍ POSTŘEH Z ODRAZŮ (CO SI BEREŠ DO INTEGRACE)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={500}
                    value={angleReflectionDraft}
                    onChange={(e) => setAngleReflectionDraft(e.target.value)}
                    placeholder="Který odraz seděl, nebo co bys řekl/a jinak?"
                    className="w-full resize-none rounded-[2px] border border-white/14 bg-[#080b1d] p-2.5 font-sans text-[0.88rem] text-[#f5f0e6] placeholder:text-[#73828f] focus:border-[#84A1A8]/75 focus:outline-none"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDecisionOpen(false)}
                      className="rounded-[2px] border border-white/14 px-3.5 py-1.5 font-sans text-[0.72rem] text-[#b9c6cf] cursor-pointer"
                    >
                      Zatím zůstat tady
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteChamber3}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-[#84A1A8]/80 bg-[#1a2942] px-4 py-1.5 font-sans text-[0.74rem] font-medium text-[#f5f0e6] cursor-pointer"
                    >
                      <span>Vstoupit do IV. komnaty</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Chamber IV generate final imprint CTA */}
          {activeChamber === 4 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#84A1A8]/30 bg-[#0d1428]/82 p-4">
              <p className="font-sans text-[0.8rem] font-light text-[#b5c3cc]">
                {state.imprint
                  ? 'Osobní otisk je uložený v tvém soukromém prostoru. Můžeš ho kdykoli aktualizovat.'
                  : 'Až budeš připraven/a, složíme ze všech 4 komnat tvůj závěrečný osobní otisk.'}
              </p>
              <button
                type="button"
                onClick={() => void handleGenerateImprint()}
                disabled={isGeneratingImprint}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[2px] border border-[#84A1A8]/80 bg-[#1a2a44] px-5 py-2 font-sans text-[0.74rem] font-medium tracking-[0.14em] text-[#f5f0e6] transition-colors hover:border-[#adc6cc] disabled:opacity-60 cursor-pointer"
              >
                {isGeneratingImprint ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[#9bc2c9]" />
                )}
                <span>{state.imprint ? 'Obnovit otisk' : 'SLOŽIT OSOBNÍ OTISK'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pinned Reply Composer */}
      <div className="relative z-20 shrink-0 border-t border-[#84A1A8]/18 bg-[#080b1d]/92 px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
        <div className="mx-auto max-w-[920px]">
          {errorText && (
            <p
              role="alert"
              className="mb-2 rounded-[2px] border border-[#d69184]/35 bg-[#2a1520]/80 px-3 py-1.5 font-sans text-[0.78rem] text-[#f4d8d0]"
            >
              {errorText}
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              rows={2}
              maxLength={1500}
              value={chamberState.draft}
              disabled={remainingTurns === 0 || isSending}
              onChange={(e) => {
                const val = e.target.value;
                setState((prev) => ({
                  ...prev,
                  chambers: {
                    ...prev.chambers,
                    [prev.activeChamber]: {
                      ...prev.chambers[prev.activeChamber],
                      draft: val,
                    },
                  },
                }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendMessage();
                }
              }}
              placeholder={
                remainingTurns === 0
                  ? 'Závěr této komnaty — ulož si své zjištění výše a pokračuj.'
                  : 'Napiš odpověď nebo použij mikrofon…'
              }
              className="flex-1 resize-none rounded-[3px] border border-[#84A1A8]/26 bg-[#0d1226]/90 px-3.5 py-2.5 font-sans text-[0.9rem] font-light text-[#f4f0e8] placeholder:text-[#7f8f9c] focus:border-[#84A1A8]/72 focus:outline-none disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => void handleSendMessage()}
              disabled={!chamberState.draft.trim() || isSending || remainingTurns === 0}
              aria-label="Odeslat odpověď"
              className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[3px] border border-[#84A1A8]/70 bg-[#18263d] text-[#f5f0e6] transition-all hover:border-[#adc6cc] hover:bg-[#223552] disabled:opacity-45 cursor-pointer"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[0.68rem] font-sans text-[#8396a2]">
            <span>Uloženo průběžně v tomto prohlížeči</span>
            <span>
              Zbývá výměn v komnatě: {remainingTurns} / {MIRROR_MAX_USER_TURNS}
            </span>
          </div>
        </div>
      </div>

      {/* Private Space Drawer */}
      <MirrorSpaceDrawer
        open={spaceOpen}
        initialTab={spaceInitialTab}
        state={state}
        onClose={() => setSpaceOpen(false)}
        onJumpToChamber={handleJumpToChamber}
        onAddNote={(text) =>
          setState((prev) => ({
            ...prev,
            notes: [
              {
                id: makeId('note'),
                chamberId: prev.activeChamber,
                text,
                createdAt: Date.now(),
              },
              ...prev.notes,
            ],
          }))
        }
        onDeleteNote={(id) =>
          setState((prev) => ({ ...prev, notes: prev.notes.filter((n) => n.id !== id) }))
        }
        onDeleteInsight={(id) =>
          setState((prev) => ({ ...prev, insights: prev.insights.filter((i) => i.id !== id) }))
        }
        onResetAll={() => {
          handleStopSpeech();
          setState(clearMirrorState());
        }}
      />
    </div>
  );
}
