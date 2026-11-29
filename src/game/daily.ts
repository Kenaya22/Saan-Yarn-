import { buildRound } from './engine';
import { hashString, mulberry32 } from './rng';
import type { Province, Question } from './types';

export const DAILY_COUNT = 5;

/** Local calendar date as YYYY-MM-DD. */
export function todayKey(d = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Milliseconds until local midnight (when the next daily unlocks). */
export function msUntilTomorrow(d = new Date()): number {
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  return next.getTime() - d.getTime();
}

/** Same 5 provinces (and same answer choices) for everyone on a given date, no server needed. */
export function dailyQuestions(date: string, pool: readonly Province[]): Question[] {
  return buildRound(pool, mulberry32(hashString(`saan-yarn:daily:${date}`)), DAILY_COUNT);
}
