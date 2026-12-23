export type ReelKind = "HISTORIA" | "MITO" | "CARRERA";

export interface ReelCandidate {
  slug: string;
  kind: ReelKind;
  title: string;
  hook: string;
  stamp?: string;
  facts: string[];
  twist: string;
  cta: string;
  sourceUrl: string;
  sourceLabel: string;
  raceDate?: Date;
}

export interface ReelBeat {
  startSec: number;
  endSec: number;
  visual: string;
  onScreen: string;
  narration: string;
}

export interface ReelScript {
  slug: string;
  kind: ReelKind;
  title: string;
  hook: string;
  stamp?: string;
  beats: ReelBeat[];
  caption: string;
  hashtags: string[];
  sourceUrl: string;
  sourceLabel: string;
  durationSec: number;
  score: number;
}

export interface ReelMetrics {
  saved: number;
  shares: number;
  reach: number;
  videoViews: number;
}
