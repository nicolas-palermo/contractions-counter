export interface Contraction {
  id: string;
  startTime: number;
  durationMs: number;
}

export interface ActiveContraction {
  startTime: number;
}

export interface LocalStorageData {
  sessionCode: string;
  contractions: Contraction[];
  activeContraction: ActiveContraction | null;
  lastSyncedAt: number | null;
}

export type AlertLevel = 'none' | 'informational' | 'urgent';
