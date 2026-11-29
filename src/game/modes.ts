import { buildRound } from './engine';
import { dailyQuestions } from './daily';
import { comboMultiplier, QUESTIONS_PER_ROUND, starsFor } from './scoring';
import { shuffle } from './rng';
import type { GameMode, Province, Question } from './types';

export const SPEED_MS = 60_000;
export const SPEED_BASE_POINTS = 100;
/** Speed mode shows only the most obvious clue. */
export const SPEED_CLUE = 2;

export interface ModeInfo {
  id: GameMode;
  name: string;
  blurb: string;
}

export const MODES: Record<GameMode, ModeInfo> = {
  classic: { id: 'classic', name: 'Classic', blurb: '10 provinces · 3 clues · 20 s per clue' },
  daily: { id: 'daily', name: 'Daily ’Yarn', blurb: 'Same 5 provinces for everyone today · one try' },
  region: { id: 'region', name: 'Region Run', blurb: 'Clear every province in one region' },
  speed: { id: 'speed', name: 'Speed ’Yarn', blurb: '60 seconds · one clue · as many as you can' },
};

export interface BuildOpts {
  mode: GameMode;
  pool: readonly Province[];
  rng: () => number;
  date?: string;
  region?: string;
}

export function buildQuestions({ mode, pool, rng, date, region }: BuildOpts): Question[] {
  switch (mode) {
    case 'daily':
      return dailyQuestions(date ?? '', pool);
    case 'region': {
      // A "region" can also be a whole island group (Luzon, Visayas, Mindanao).
      const inRegion = pool.filter((p) => p.region === region || p.island === region);
      // Choices still come from the whole country so small regions stay fair.
      const ordered = shuffle(inRegion, rng);
      const qs = buildRound(pool, rng, pool.length);
      const byId = new Map(qs.map((q) => [q.province.id, q]));
      return ordered.map((p) => byId.get(p.id)!);
    }
    case 'speed':
      return buildRound(pool, rng, pool.length);
    default:
      return buildRound(pool, rng, QUESTIONS_PER_ROUND);
  }
}

export function speedPoints(streak: number): number {
  return Math.round(SPEED_BASE_POINTS * comboMultiplier(streak));
}

/** 1–3 stars. Classic uses the plan's 5/8/10; other modes scale to their length. */
export function starsForRound(mode: GameMode, correct: number, total: number): 0 | 1 | 2 | 3 {
  if (mode === 'classic') return starsFor(correct);
  if (mode === 'speed') return correct >= 15 ? 3 : correct >= 10 ? 2 : correct >= 5 ? 1 : 0;
  if (total === 0) return 0;
  const f = correct / total;
  return f >= 1 ? 3 : f >= 0.8 ? 2 : f >= 0.5 ? 1 : 0;
}

export const ISLAND_GROUPS = ['Luzon', 'Visayas', 'Mindanao'] as const;

/** Regions with at least two provinces, in north-to-south order of first appearance. */
export function regionsOf(pool: readonly Province[]): { region: string; island: string; count: number }[] {
  const out = new Map<string, { region: string; island: string; count: number }>();
  for (const p of pool) {
    const r = out.get(p.region) ?? { region: p.region, island: p.island, count: 0 };
    r.count++;
    out.set(p.region, r);
  }
  return [...out.values()].filter((r) => r.count >= 2);
}
