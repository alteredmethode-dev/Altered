export type MirrorChamberId = 1 | 2 | 3 | 4;

export type MirrorVoiceMode = 'female' | 'male' | 'off';

export interface MirrorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: number;
}

export interface MirrorInsight {
  id: string;
  chamberId: MirrorChamberId;
  text: string;
  source: 'user' | 'assistant' | 'note';
  createdAt: number;
}

export interface MirrorNote {
  id: string;
  chamberId: MirrorChamberId;
  text: string;
  createdAt: number;
}

export interface MirrorAngles {
  protector: string;
  underGlass: string;
  witness: string;
}

export interface MirrorImprint {
  wordsOverTime: string;
  rolesAndCost: string;
  underTheGlass: string;
  acceptedVsRejected: string;
  capturedConnections: string;
  quietAnchor: string;
  createdAt: number;
}

export interface MirrorChamberState {
  id: MirrorChamberId;
  messages: MirrorMessage[];
  draft: string;
  completed: boolean;
  userTurnCount: number;
  ttsCallsUsed: number;
}

export interface MirrorJourneyState {
  started: boolean;
  activeChamber: MirrorChamberId;
  voiceMode: MirrorVoiceMode;
  /** Optional stimulus phrase selected at entry to Chamber I */
  selectedStimulus: string;
  /** Key truth sentence saved at the end of Chamber I */
  anchorQuote: string;
  /** Map of chosen role from Chamber II (in the user's own words) */
  chosenRole: {
    name: string;
    protects: string;
    costs: string;
  };
  /** Three quiet reflective perspectives generated in Chamber III */
  angles: MirrorAngles | null;
  /** User's reaction or choice regarding the three angles */
  chosenAngleKey: 'protector' | 'underGlass' | 'witness' | 'custom' | null;
  angleReflection: string;
  chambers: Record<MirrorChamberId, MirrorChamberState>;
  insights: MirrorInsight[];
  notes: MirrorNote[];
  imprint: MirrorImprint | null;
  updatedAt: number;
}

export interface MirrorChamberMeta {
  id: MirrorChamberId;
  roman: string;
  title: string;
  subtitle: string;
  promptHint: string;
  openingQuestion: string;
  decisionLabel: string;
  maxUserTurns: number;
}

export const MIRROR_MAX_USER_TURNS = 10;
export const MIRROR_MAX_TTS_PER_CHAMBER = 12;

export const MIRROR_STIMULI: readonly string[] = [
  'Když mě lidé vidí jako silnou osobu, uvnitř je ticho jiného druhu.',
  'Často reaguji dřív, než si všimnu, koho se vlastně snažím uchránit.',
  'Mám pocit, že některé role už mi nesedí, ale neumím je sundat.',
];

export const MIRROR_CHAMBERS: readonly MirrorChamberMeta[] = [
  {
    id: 1,
    roman: 'I',
    title: 'První setkání',
    subtitle: 'Tvář před zrcadlem',
    promptHint: 'Jaký obraz sebe sama ukazuješ světu a kde cítíš tenké sklo mezi navenek a uvnitř.',
    openingQuestion:
      'Když se na chvíli zastavíš před zrcadlem — jaký obraz o tobě lidé kolem obvykle vidí na první pohled, a co jim možná zůstává skryté?',
    decisionLabel: 'Klíčová věta: Koho ukazuješ',
    maxUserTurns: MIRROR_MAX_USER_TURNS,
  },
  {
    id: 2,
    roman: 'II',
    title: 'Další vrstva',
    subtitle: 'Role a tenké sklo',
    promptHint: 'Role, očekávání a ochranné strategie, které řídí tvá rozhodování.',
    openingQuestion:
      'Vrátím se k tomu, co sis z první komnaty uložil/a. Jakou roli dnes nosíš nejčastěji — a co od ní čekáš, že tě ochrání?',
    decisionLabel: 'Vybraná role a její cena',
    maxUserTurns: MIRROR_MAX_USER_TURNS,
  },
  {
    id: 3,
    roman: 'III',
    title: 'Vnitřní rozpor',
    subtitle: 'Odraz z druhé strany',
    promptHint: 'Tiché napětí mezi tím, co tě chrání, a tím, co pod sklem čeká na prostor.',
    openingQuestion:
      'Když se na tu vybranou roli podíváš s odstupem, kde se v tobě potkávají dvě přání, která jdou proti sobě?',
    decisionLabel: 'Odraz, který nejvíc zasáhl',
    maxUserTurns: MIRROR_MAX_USER_TURNS,
  },
  {
    id: 4,
    roman: 'IV',
    title: 'Integrace',
    subtitle: 'Osobní závěrečný otisk',
    promptHint: 'Poskládání vlastních slov, zlomových souvislostí a jedné tiché kotvy do reality.',
    openingQuestion:
      'Když se teď ohlédneš přes všechny tři komnaty: co z toho, co jsi řekl/a, je ti dnes nejblíž — a co už možná nemusíš nosit tak těsně?',
    decisionLabel: 'Závěrečný osobní otisk',
    maxUserTurns: MIRROR_MAX_USER_TURNS,
  },
];
