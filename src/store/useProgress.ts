import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Difficulty, GameMode, QuestionResult } from '../game/types';
import { emojiGrid } from '../game/share';

export const STORAGE_KEY = 'saan-yarn:v1';
export const STORAGE_VERSION = 3;

/** Unlock rules from the plan. */
export const REGION_RUN_UNLOCK_GAMES = 3;
export const SPEED_UNLOCK_CORRECT = 10;

export interface Settings {
  sound: boolean;
  music: boolean;
  haptics: boolean;
  difficulty: Difficulty;
}

/** Best scores keyed by "mode:difficulty" (e.g. "classic:easy") or "speed". */
export type BestScores = Record<string, number>;

export interface ProvinceStat {
  seen: number;
  correct: number;
}

export interface DailyState {
  /** Date (YYYY-MM-DD) of the last completed daily. */
  lastDate: string | null;
  streak: number;
  bestStreak: number;
  lastScore: number;
  lastCorrect: number;
  /** Emoji grid of the last daily, for sharing. */
  lastGrid: string;
  lastTotal: number;
}

export interface ProgressData {
  /** Province ids the player has guessed correctly at least once. */
  lit: string[];
  best: BestScores;
  /** Rounds finished per mode. */
  played: Partial<Record<GameMode, number>>;
  totals: { correct: number; answered: number; bestCombo: number };
  perProvince: Record<string, ProvinceStat>;
  daily: DailyState;
  /** Regions cleared in Region Run (every province answered correctly in one run). */
  regionsCleared: string[];
  settings: Settings;
}

export interface RoundRecord {
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  results: QuestionResult[];
  bestCombo: number;
  /** Today's date (YYYY-MM-DD), required for daily rounds. */
  date?: string;
  /** Region name for Region Run. */
  region?: string;
}

export interface RoundSummary {
  newBest: boolean;
  newlyLit: string[];
  streak?: number;
  regionCleared?: boolean;
}

interface ProgressActions {
  recordRound: (r: RoundRecord) => RoundSummary;
  setSetting: <K extends keyof Settings>(key: K, value: Settings[K]) => void;
  reset: () => void;
}

export const initialProgress: ProgressData = {
  lit: [],
  best: {},
  played: {},
  totals: { correct: 0, answered: 0, bestCombo: 0 },
  perProvince: {},
  daily: { lastDate: null, streak: 0, bestStreak: 0, lastScore: 0, lastCorrect: 0, lastGrid: '', lastTotal: 0 },
  regionsCleared: [],
  settings: { sound: true, music: true, haptics: true, difficulty: 'easy' },
};

export function bestKey(mode: GameMode, difficulty: Difficulty) {
  return mode === 'speed' || mode === 'daily' ? mode : `${mode}:${difficulty}`;
}

/** Whole days between two YYYY-MM-DD dates (b − a). */
export function daysBetween(a: string, b: string): number {
  const t = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
  return Math.round((t(b) - t(a)) / 86_400_000);
}

/** Streak the player still holds on `today` (0 if they missed a day). */
export function liveStreak(daily: DailyState, today: string): number {
  if (!daily.lastDate) return 0;
  return daysBetween(daily.lastDate, today) <= 1 ? daily.streak : 0;
}

/** Upgrades saved data from older versions to the current shape. */
export function migrateProgress(persisted: unknown, version: number): ProgressData {
  const old = (persisted ?? {}) as Record<string, unknown>;
  const data: ProgressData = { ...initialProgress, ...(old as Partial<ProgressData>) };
  if (version < 2) {
    // v1 stored a single classic best ({ classic: n }) and had no music/difficulty settings.
    const v1Best = (old.best as { classic?: number } | undefined)?.classic ?? 0;
    data.best = v1Best ? { 'classic:easy': v1Best } : {};
  }
  // v3 added perProvince, daily and regionsCleared; defaults come from initialProgress.
  data.daily = { ...initialProgress.daily, ...(old.daily as Partial<DailyState> | undefined) };
  data.settings = { ...initialProgress.settings, ...(old.settings as Partial<Settings> | undefined) };
  return data;
}

export const useProgress = create<ProgressData & ProgressActions>()(
  persist(
    (set, get) => ({
      ...initialProgress,
      recordRound: ({ mode, difficulty, score, results, bestCombo, date, region }) => {
        const s = get();
        const correctIds = results.filter((r) => r.correct).map((r) => r.provinceId);
        const known = new Set(s.lit);
        const newlyLit = correctIds.filter((id) => !known.has(id));
        const key = bestKey(mode, difficulty);
        const prevBest = s.best[key] ?? 0;

        const perProvince = { ...s.perProvince };
        for (const r of results) {
          const p = perProvince[r.provinceId] ?? { seen: 0, correct: 0 };
          perProvince[r.provinceId] = { seen: p.seen + 1, correct: p.correct + (r.correct ? 1 : 0) };
        }

        const summary: RoundSummary = { newBest: score > prevBest && score > 0, newlyLit };
        let daily = s.daily;
        if (mode === 'daily' && date) {
          const streak = liveStreak(s.daily, date) + (s.daily.lastDate === date ? 0 : 1);
          daily = {
            lastDate: date,
            streak,
            bestStreak: Math.max(s.daily.bestStreak, streak),
            lastScore: score,
            lastCorrect: correctIds.length,
            lastGrid: emojiGrid(results),
            lastTotal: results.length,
          };
          summary.streak = streak;
        }
        let regionsCleared = s.regionsCleared;
        if (mode === 'region' && region && results.length > 0 && correctIds.length === results.length) {
          summary.regionCleared = true;
          if (!regionsCleared.includes(region)) regionsCleared = [...regionsCleared, region];
        }

        set({
          lit: [...s.lit, ...newlyLit],
          best: { ...s.best, [key]: Math.max(prevBest, score) },
          played: { ...s.played, [mode]: (s.played[mode] ?? 0) + 1 },
          totals: {
            correct: s.totals.correct + correctIds.length,
            answered: s.totals.answered + results.length,
            bestCombo: Math.max(s.totals.bestCombo, bestCombo),
          },
          perProvince,
          daily,
          regionsCleared,
        });
        return summary;
      },
      setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),
      reset: () => set({ ...initialProgress, settings: get().settings }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ lit, best, played, totals, perProvince, daily, regionsCleared, settings }) => ({
        lit,
        best,
        played,
        totals,
        perProvince,
        daily,
        regionsCleared,
        settings,
      }),
      migrate: migrateProgress,
    },
  ),
);
