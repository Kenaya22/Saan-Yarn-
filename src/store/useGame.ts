import { create } from 'zustand';
import type { ClueIndex, Difficulty, Question, QuestionResult } from '../game/types';
import { buildRound } from '../game/engine';
import { CLUE_MS, QUESTIONS_PER_ROUND, perfectBonus, questionPoints, secondsLeft } from '../game/scoring';
import { PROVINCES } from '../game/provinces';
import { useProgress } from './useProgress';

export type GamePhase = 'idle' | 'playing' | 'feedback' | 'results';

export interface Feedback {
  correct: boolean;
  points: number;
  multiplier: number;
  timedOut: boolean;
}

interface GameState {
  phase: GamePhase;
  difficulty: Difficulty;
  paused: boolean;
  questions: Question[];
  index: number;
  clueIndex: ClueIndex;
  elapsedMs: number;
  /** Wrong choices already picked on the current question. */
  ruledOut: string[];
  /** Id of the most recent wrong pick (drives the shake animation). */
  wrongPick: { id: string; n: number } | null;
  score: number;
  streak: number;
  bestCombo: number;
  results: QuestionResult[];
  feedback: Feedback | null;
  bonus: number;
  /** Filled in when the round ends and progress is saved. */
  summary: { newBest: boolean; newlyLit: string[] } | null;
}

interface GameActions {
  start: (difficulty?: Difficulty, rng?: () => number) => void;
  tick: (dtMs: number) => void;
  pick: (provinceId: string) => void;
  reveal: () => void;
  next: () => void;
  setPaused: (paused: boolean) => void;
  quit: () => void;
}

const idle: GameState = {
  phase: 'idle',
  difficulty: 'easy',
  paused: false,
  questions: [],
  index: 0,
  clueIndex: 0,
  elapsedMs: 0,
  ruledOut: [],
  wrongPick: null,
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

  return {
    ...idle,

    start: (difficulty = get().difficulty, rng = Math.random) =>
      set({ ...idle, difficulty, phase: 'playing', questions: buildRound(PROVINCES, rng, QUESTIONS_PER_ROUND) }),

    tick: (dtMs) => {
      const s = get();
      if (s.phase !== 'playing' || s.paused) return;
      const elapsedMs = s.elapsedMs + dtMs;
      if (elapsedMs >= CLUE_MS) set(advancePatch(s, true));
      else set({ elapsedMs });
    },

    pick: (provinceId) => {
      const s = get();
      if (s.phase !== 'playing' || s.paused || s.ruledOut.includes(provinceId)) return;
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
      if (s.phase !== 'playing' || s.paused || s.clueIndex >= 2) return;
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
        const correct = s.results.filter((r) => r.correct).length;
        const bonus = perfectBonus(correct, s.questions.length);
        const score = s.score + bonus;
        const summary = useProgress.getState().recordRound({
          key: `classic:${s.difficulty}`,
          score,
          correct,
          answered: s.results.length,
          bestCombo: s.bestCombo,
          lit: s.results.filter((r) => r.correct).map((r) => r.provinceId),
        });
        set({ phase: 'results', bonus, score, feedback: null, summary });
      }
    },

    setPaused: (paused) => {
      if (get().phase === 'playing') set({ paused });
    },

    quit: () => set({ ...idle }),
  };
});
