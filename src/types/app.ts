/**
 * Shared application types prepared for future expansion of ALTERED
 * (gallery, artwork selection, dialogue space, and reflection views).
 */
export type AlteredView = 'intro' | 'world' | 'gallery' | 'guide' | 'mirror';

export interface GuideMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface GuideSummary {
  artworkId: string;
  artworkLabel: string;
  whatYouSaid: string;
  recurringThemes: string;
  connections: string;
  offeredVsAccepted: string;
  openQuestions: string;
  oneSmallStep: string;
}

export interface AlteredSceneHandle {
  /** Triggers a gentle luminous pulse inside the central portal membrane. */
  triggerPulse: () => void;
  /** Cleans up WebGL resources, animation loops, and listeners. */
  dispose: () => void;
}

export type ArtworkAnimationType =
  | 'rain'
  | 'mist'
  | 'glints'
  | 'leaves'
  | 'particles'
  | 'water'
  | 'shadows';

export type TemporaryStudyKey =
  | 'backs-turned'
  | 'cliff-edge'
  | 'long-table'
  | 'glass-wall'
  | 'closed-door'
  | 'dark-forest'
  | 'empty-stairs'
  | 'against-crowd'
  | 'hands-touch'
  | 'crossroads'
  | 'water-reflection'
  | 'light-beam'
  | 'long-corridor'
  | 'open-gate';

export interface GalleryArtwork {
  id: string;
  order: number;
  title: string;
  description: string;
  animation: ArtworkAnimationType;
  /** Real generated raster artwork path (slots 01–06). */
  imageUrl?: string;
  /** Bespoke temporary atmospheric study visual key (slots 07–20). */
  studyKey?: TemporaryStudyKey;
  /** Explicitly marks temporary atmospheric study visuals per project spec. */
  isTemporaryVisual?: boolean;
}
