import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Difficulty } from '../game/types';

export const STORAGE_KEY = 'saan-yarn:v1';
export const STORAGE_VERSION = 2;

export interface Settings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  difficulty: Difficulty;
}

/** Best scores keyed by "mode:difficulty", e.g. "classic:easy". */
export type BestScores = Record<string, number>;

export interface ProgressData {
  /** Province ids the player has guessed correctly at least once. */
  lit: string[];
  best: BestScores;
  played: { classic: number };
  totals: { correct: number; answered: number; bestCombo: number };
  settings: Settings;
}

interface ProgressActions {
  recordRound: (r: {
    key: string;
    score: number;
    correct: number;
    answered: number;
    bestCombo: number;
    lit: string[];
  }) => { newBest: boolean; newlyLit: string[] };
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const initialProgress: ProgressData = {
  lit: [],
  best: {},
  played: { classic: 0 },
  totals: { correct: 0, answered: 0, bestCombo: 0 },
  settings: { sound: true, music: true, haptics: true, difficulty: 'easy' },
};

/** Upgrades saved data from older versions to the current shape. */
export function migrateProgress(persisted: unknown, version: number): ProgressData {
  const old = (persisted ?? {}) as Record<string, unknown>;
  const data = { ...initialProgress, ...(old as Partial<ProgressData>) };
  if (version < 2) {
    // v1 stored a single classic best ({ classic: n }) and had no music/difficulty settings.
    const v1Best = (old.best as { classic?: number } | undefined)?.classic ?? 0;
    data.best = v1Best ? { 'classic:easy': v1Best } : {};
  }
  data.settings = { ...initialProgress.settings, ...(old.settings as Partial<Settings> | undefined) };
  return data;
}

export const useProgress = create<ProgressData & ProgressActions>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      recordRound: ({ key, score, correct, answered, bestCombo, lit }) => {
        const s = get();
        const known = new Set(s.lit);
        const newlyLit = lit.filter((id) => !known.has(id));
        const prevBest = s.best[key] ?? 0;
        const newBest = score > prevBest;
        set({
          lit: [...s.lit, ...newlyLit],
          best: { ...s.best, [key]: Math.max(prevBest, score) },
          played: { classic: s.played.classic + 1 },
          totals: {
            correct: s.totals.correct + correct,
            answered: s.totals.answered + answered,
            bestCombo: Math.max(s.totals.bestCombo, bestCombo),
          },
        });
        return { newBest, newlyLit };
      },
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      reset: () => set({ ...initialProgress, settings: get().settings }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lit, best, played, totals, settings }) => ({ lit, best, played, totals, settings }),
      migrate: migrateProgress,
    },
  ),
);
