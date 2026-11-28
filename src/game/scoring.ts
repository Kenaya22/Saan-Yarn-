import type { ClueIndex } from './types';

export const CLUE_SECONDS = 20;
export const CLUE_MS = CLUE_SECONDS * 1000;
export const QUESTIONS_PER_ROUND = 10;
export const BASE_POINTS: Record<ClueIndex, number> = { 0: 300, 1: 200, 2: 100 };
export const TIME_BONUS_PER_SECOND = 5;
export const COMBO_STEP = 0.25;
export const COMBO_MAX = 2;
export const PERFECT_BONUS = 1000;

/**
 * Multiplier for a correct answer, given the streak of consecutive correct
 * answers *including* this one: 1st ×1.0, 2nd ×1.25, … capped at ×2.0.
 */
export function comboMultiplier(streak: number): number {
  if (streak <= 1) return 1;
  return Math.min(COMBO_MAX, 1 + COMBO_STEP * (streak - 1));
}

/** Whole seconds left on the clue timer (what the player sees). */
export function secondsLeft(elapsedMs: number): number {
  return Math.max(0, Math.ceil((CLUE_MS - elapsedMs) / 1000));
}

export function questionPoints(clueIndex: ClueIndex, secsLeft: number, streak: number): number {
  const raw = BASE_POINTS[clueIndex] + TIME_BONUS_PER_SECOND * Math.max(0, secsLeft);
  return Math.round(raw * comboMultiplier(streak));
}

/** Points lost by revealing the next clue (base value difference). */
export function revealCost(clueIndex: ClueIndex): number {
  if (clueIndex >= 2) return 0;
  return BASE_POINTS[clueIndex] - BASE_POINTS[(clueIndex + 1) as ClueIndex];
}

export function starsFor(correct: number): 0 | 1 | 2 | 3 {
  if (correct >= 10) return 3;
  if (correct >= 8) return 2;
  if (correct >= 5) return 1;
  return 0;
}

export function perfectBonus(correct: number, total: number): number {
  return total > 0 && correct === total ? PERFECT_BONUS : 0;
}
