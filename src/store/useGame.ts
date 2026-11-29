import { create } from 'zustand';
import type { ClueIndex, Difficulty, GameMode, Question, QuestionResult } from '../game/types';
import { CLUE_MS, perfectBonus, questionPoints, secondsLeft } from '../game/scoring';
import { SPEED_CLUE, SPEED_MS, buildQuestions, speedPoints } from '../game/modes';
import { PROVINCES } from '../game/provinces';
import { todayKey } from '../game/daily';
import { useProgress, type RoundSummary } from './useProgress';

export type GamePhase = 'idle' | 'playing' | 'feedback' | 'results';

export interface Feedback {
  correct: boolean;
  points: number;
  multiplier: number;
  timedOut: boolean;
}

export interface StartOpts {
  mode?: GameMode;
  difficulty?: Difficulty;
  region?: string;
  date?: string;
  rng?: () => number;
}

interface GameState {
  phase: GamePhase;
  mode: GameMode;
  difficulty: Difficulty;
  region: string | null;
  date: string | null;
  paused: boolean;
  questions: Question[];
  index: number;
  clueIndex: ClueIndex;
  /** Time on the current clue (or, in Speed mode, the whole round). */
  elapsedMs: number;
  /** Wrong choices already picked on the current question. */
  ruledOut: string[];
  /** Most recent wrong pick (drives the shake animation). */
  wrongPick: { id: string; n: number } | null;
  /** Speed mode: quick flash after each answer instead of a feedback sheet. */
  flash: { correct: boolean; n: number; answer: string } | null;
  score: number;
  streak: number;
  bestCombo: number;
  results: QuestionResult[];
  feedback: Feedback | null;
  bonus: number;
  /** Filled in when the round ends and progress is saved. */
  summary: RoundSummary | null;
}

interface GameActions {
  start: (opts?: StartOpts) => void;
  tick: (dtMs: number) => void;
  pick: (provinceId: string) => void;
  reveal: () => void;
  next: () => void;
  setPaused: (paused: boolean) => void;
  quit: () => void;
}

const idle: GameState = {
  phase: 'idle',
  mode: 'classic',
  difficulty: 'easy',
  region: null,
  date: null,
  paused: false,
  questions: [],
  index: 0,
  clueIndex: 0,
  elapsedMs: 0,
  ruledOut: [],
  wrongPick: null,
  flash: null,
  score: 0,
  streak: 0,
  bestCombo: 0,
  results: [],
  feedback: null,
  bonus: 0,
  summary: null,
};

export const useGame = create<GameState & GameActions>()((set, get) => {
  type S = GameState & GameActions;

  /** Saves the round and shows results. */
  const finish = (s: S, results: QuestionResult[], score: number, bestCombo: number) => {
    const correct = results.filter((r) => r.correct).length;
    const bonus = s.mode === 'classic' ? perfectBonus(correct, s.questions.length) : 0;
    const total = score + bonus;
    const summary = useProgress.getState().recordRound({
      mode: s.mode,
      difficulty: s.difficulty,
      score: total,
      results,
      bestCombo,
      date: s.date ?? undefined,
      region: s.region ?? undefined,
    });
    set({ phase: 'results', bonus, score: total, results, bestCombo, feedback: null, flash: null, summary });
  };

  /** State change that ends the current question as a miss. */
  const missPatch = (s: S, timedOut: boolean): Partial<GameState> => {
    const q = s.questions[s.index];
    return {
      phase: 'feedback',
      streak: 0,
      feedback: { correct: false, points: 0, multiplier: 1, timedOut },
      results: [...s.results, { provinceId: q.province.id, correct: false, clueIndex: s.clueIndex, points: 0 }],
    };
  };

  /** State change that shows the next clue, or misses if this was the last one. */
  const advancePatch = (s: S, timedOut: boolean): Partial<GameState> =>
    s.clueIndex < 2 ? { clueIndex: (s.clueIndex + 1) as ClueIndex, elapsedMs: 0 } : missPatch(s, timedOut);

  /** Speed mode: score the answer and jump straight to the next question. */
  const speedAnswer = (s: S, provinceId: string) => {
    const q = s.questions[s.index];
    const correct = provinceId === q.province.id;
    const streak = correct ? s.streak + 1 : 0;
    const points = correct ? speedPoints(streak) : 0;
    const results = [...s.results, { provinceId: q.province.id, correct, clueIndex: SPEED_CLUE as ClueIndex, points }];
    const index = (s.index + 1) % s.questions.length;
    set({
      index,
      score: s.score + points,
      streak,
      bestCombo: Math.max(s.bestCombo, streak),
      results,
      ruledOut: [],
      wrongPick: correct ? s.wrongPick : { id: provinceId, n: (s.wrongPick?.n ?? 0) + 1 },
      flash: { correct, n: (s.flash?.n ?? 0) + 1, answer: q.province.name },
    });
  };

  return {
    ...idle,

    start: ({ mode = 'classic', difficulty = get().difficulty, region, date, rng = Math.random } = {}) => {
      const day = mode === 'daily' ? (date ?? todayKey()) : null;
      set({
        ...idle,
        mode,
        difficulty,
        region: region ?? null,
        date: day,
        phase: 'playing',
        clueIndex: mode === 'speed' ? (SPEED_CLUE as ClueIndex) : 0,
        questions: buildQuestions({ mode, pool: PROVINCES, rng, date: day ?? undefined, region }),
      });
    },

    tick: (dtMs) => {
      const s = get();
      if (s.phase !== 'playing' || s.paused) return;
      const elapsedMs = s.elapsedMs + dtMs;
      if (s.mode === 'speed') {
        if (elapsedMs >= SPEED_MS) {
          set({ elapsedMs: SPEED_MS });
          finish(get(), s.results, s.score, s.bestCombo);
        } else set({ elapsedMs });
        return;
      }
      if (elapsedMs >= CLUE_MS) set(advancePatch(s, true));
      else set({ elapsedMs });
    },

    pick: (provinceId) => {
      const s = get();
      if (s.phase !== 'playing' || s.paused || s.ruledOut.includes(provinceId)) return;
      if (s.mode === 'speed') return speedAnswer(s, provinceId);
      const q = s.questions[s.index];
      if (provinceId === q.province.id) {
        const streak = s.streak + 1;
        const points = questionPoints(s.clueIndex, secondsLeft(s.elapsedMs), streak);
        const multiplier = points / questionPoints(s.clueIndex, secondsLeft(s.elapsedMs), 1);
        set({
          phase: 'feedback',
          score: s.score + points,
          streak,
          bestCombo: Math.max(s.bestCombo, streak),
          feedback: { correct: true, points, multiplier, timedOut: false },
          results: [...s.results, { provinceId, correct: true, clueIndex: s.clueIndex, points }],
        });
      } else {
        set({
          ruledOut: [...s.ruledOut, provinceId],
          wrongPick: { id: provinceId, n: (s.wrongPick?.n ?? 0) + 1 },
          ...advancePatch(s, false),
        });
      }
    },

    reveal: () => {
      const s = get();
      if (s.phase !== 'playing' || s.paused || s.clueIndex >= 2 || s.mode === 'speed') return;
      set({ clueIndex: (s.clueIndex + 1) as ClueIndex, elapsedMs: 0 });
    },

    next: () => {
      const s = get();
      if (s.phase !== 'feedback') return;
      if (s.index + 1 < s.questions.length) {
        set({
          phase: 'playing',
          index: s.index + 1,
          clueIndex: 0,
          elapsedMs: 0,
          ruledOut: [],
          wrongPick: null,
          feedback: null,
        });
      } else {
        finish(s, s.results, s.score, s.bestCombo);
      }
    },

    setPaused: (paused) => {
      if (get().phase === 'playing') set({ paused });
    },

    quit: () => {
      const s = get();
      // Daily is one attempt: quitting early still uses it up.
      if (s.mode === 'daily' && (s.phase === 'playing' || s.phase === 'feedback')) {
        return finish(s, s.results, s.score, s.bestCombo);
      }
      set({ ...idle, difficulty: get().difficulty });
    },
  };
});
