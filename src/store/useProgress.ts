import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const STORAGE_KEY = 'saan-yarn:v1';
export const STORAGE_VERSION = 1;

export interface Settings {
  sound: boolean;
  haptics: boolean;
}

export interface ProgressData {
  /** Province ids the player has guessed correctly at least once. */
  lit: string[];
  best: { classic: number };
  played: { classic: number };
  totals: { correct: number; answered: number; bestCombo: number };
  settings: Settings;
}

interface ProgressActions {
  recordRound: (r: { score: number; correct: number; answered: number; bestCombo: number; lit: string[] }) => {
    newBest: boolean;
    newlyLit: string[];
  };
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const initialProgress: ProgressData = {
  lit: [],
  best: { classic: 0 },
  played: { classic: 0 },
  totals: { correct: 0, answered: 0, bestCombo: 0 },
  settings: { sound: true, haptics: true },
};

export const useProgress = create<ProgressData & ProgressActions>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      recordRound: ({ score, correct, answered, bestCombo, lit }) => {
        const s = get();
        const known = new Set(s.lit);
        const newlyLit = lit.filter((id) => !known.has(id));
        const newBest = score > s.best.classic;
        set({
          lit: [...s.lit, ...newlyLit],
          best: { classic: Math.max(s.best.classic, score) },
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
      reset: () => set({ ...initialProgress }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lit, best, played, totals, settings }) => ({ lit, best, played, totals, settings }),
      // Future schema changes go here, keyed on the stored version.
      migrate: (persisted) => ({ ...initialProgress, ...(persisted as Partial<ProgressData>) }),
    },
  ),
);
