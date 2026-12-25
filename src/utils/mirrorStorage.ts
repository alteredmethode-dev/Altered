import {
  MIRROR_CHAMBERS,
  type MirrorChamberId,
  type MirrorChamberState,
  type MirrorJourneyState,
  type MirrorVoiceMode,
} from '../types/mirror';

const STORAGE_KEY = 'altered_mirror_journey_v1';
const VOICE_PREF_KEY = 'altered_guide_voice_mode';

function createInitialChamber(id: MirrorChamberId): MirrorChamberState {
  const meta = MIRROR_CHAMBERS.find((c) => c.id === id) ?? MIRROR_CHAMBERS[0];
  return {
    id,
    messages: [
      {
        id: `m-open-${id}`,
        role: 'assistant',
        text: meta.openingQuestion,
        createdAt: Date.now(),
      },
    ],
    draft: '',
    completed: false,
    userTurnCount: 0,
    ttsCallsUsed: 0,
  };
}

function readDefaultVoiceMode(): MirrorVoiceMode {
  try {
    const saved = window.localStorage.getItem(VOICE_PREF_KEY) || window.sessionStorage.getItem(VOICE_PREF_KEY);
    if (saved === 'female' || saved === 'male' || saved === 'off') return saved;
  } catch {
    // Ignore storage read restrictions
  }
  return 'off';
}

export function createInitialMirrorState(): MirrorJourneyState {
  return {
    started: false,
    activeChamber: 1,
    voiceMode: readDefaultVoiceMode(),
    selectedStimulus: '',
    anchorQuote: '',
    chosenRole: {
      name: '',
      protects: '',
      costs: '',
    },
    angles: null,
    chosenAngleKey: null,
    angleReflection: '',
    chambers: {
      1: createInitialChamber(1),
      2: createInitialChamber(2),
      3: createInitialChamber(3),
      4: createInitialChamber(4),
    },
    insights: [],
    notes: [],
    imprint: null,
    updatedAt: Date.now(),
  };
}

export function loadMirrorState(): MirrorJourneyState {
  const fallback = createInitialMirrorState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MirrorJourneyState>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const validChamber = (id: unknown): MirrorChamberId =>
      id === 1 || id === 2 || id === 3 || id === 4 ? id : 1;

    const mergeChamber = (id: MirrorChamberId): MirrorChamberState => {
      const base = createInitialChamber(id);
      const saved = parsed.chambers?.[id];
      if (!saved || typeof saved !== 'object') return base;
      const msgs = Array.isArray(saved.messages)
        ? saved.messages.filter(
            (m) =>
              m &&
              typeof m === 'object' &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
        : base.messages;
      return {
        id,
        messages: msgs.length > 0 ? msgs : base.messages,
        draft: typeof saved.draft === 'string' ? saved.draft.slice(0, 1500) : '',
        completed: Boolean(saved.completed),
        userTurnCount: typeof saved.userTurnCount === 'number' ? saved.userTurnCount : msgs.filter((m) => m.role === 'user').length,
        ttsCallsUsed: typeof saved.ttsCallsUsed === 'number' ? saved.ttsCallsUsed : 0,
      };
    };

    const voiceMode: MirrorVoiceMode =
      parsed.voiceMode === 'female' || parsed.voiceMode === 'male' || parsed.voiceMode === 'off'
        ? parsed.voiceMode
        : fallback.voiceMode;

    return {
      started: Boolean(parsed.started),
      activeChamber: validChamber(parsed.activeChamber),
      voiceMode,
      selectedStimulus: typeof parsed.selectedStimulus === 'string' ? parsed.selectedStimulus : '',
      anchorQuote: typeof parsed.anchorQuote === 'string' ? parsed.anchorQuote : '',
      chosenRole: {
        name: typeof parsed.chosenRole?.name === 'string' ? parsed.chosenRole.name : '',
        protects: typeof parsed.chosenRole?.protects === 'string' ? parsed.chosenRole.protects : '',
        costs: typeof parsed.chosenRole?.costs === 'string' ? parsed.chosenRole.costs : '',
      },
      angles:
        parsed.angles &&
        typeof parsed.angles === 'object' &&
        typeof parsed.angles.protector === 'string'
          ? {
              protector: parsed.angles.protector,
              underGlass: typeof parsed.angles.underGlass === 'string' ? parsed.angles.underGlass : '',
              witness: typeof parsed.angles.witness === 'string' ? parsed.angles.witness : '',
            }
          : null,
      chosenAngleKey:
        parsed.chosenAngleKey === 'protector' ||
        parsed.chosenAngleKey === 'underGlass' ||
        parsed.chosenAngleKey === 'witness' ||
        parsed.chosenAngleKey === 'custom'
          ? parsed.chosenAngleKey
          : null,
      angleReflection: typeof parsed.angleReflection === 'string' ? parsed.angleReflection : '',
      chambers: {
        1: mergeChamber(1),
        2: mergeChamber(2),
        3: mergeChamber(3),
        4: mergeChamber(4),
      },
      insights: Array.isArray(parsed.insights) ? parsed.insights : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      imprint: parsed.imprint && typeof parsed.imprint === 'object' ? parsed.imprint : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return fallback;
  }
}

export function saveMirrorState(state: MirrorJourneyState): void {
  try {
    const next: MirrorJourneyState = { ...state, updatedAt: Date.now() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.localStorage.setItem(VOICE_PREF_KEY, next.voiceMode);
    window.sessionStorage.setItem(VOICE_PREF_KEY, next.voiceMode);
  } catch {
    // Gracefully skip persistence if storage quota is full or blocked
  }
}

export function hasSavedMirrorProgress(): boolean {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as Partial<MirrorJourneyState>;
    return Boolean(parsed?.started);
  } catch {
    return false;
  }
}

export function clearMirrorState(): MirrorJourneyState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors
  }
  return createInitialMirrorState();
}
