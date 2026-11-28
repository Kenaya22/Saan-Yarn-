import type { Province, Question } from './types';
import { shuffle } from './rng';

export const CHOICES_PER_QUESTION = 4;

/**
 * Three wrong answers for a province. Prefers provinces from the same island
 * group so the choices aren't trivially easy, then fills from the rest.
 */
export function pickDistractors(
  answer: Province,
  pool: readonly Province[],
  rng: () => number,
  count = CHOICES_PER_QUESTION - 1,
): Province[] {
  const others = pool.filter((p) => p.id !== answer.id);
  const same = shuffle(
    others.filter((p) => p.island === answer.island),
    rng,
  );
  const rest = shuffle(
    others.filter((p) => p.island !== answer.island),
    rng,
  );
  // Mostly same-island, but keep one slot open for variety when possible.
  const fromSame = Math.min(same.length, rest.length > 0 ? count - 1 : count);
  return [...same.slice(0, fromSame), ...rest].slice(0, count);
}

export function buildRound(pool: readonly Province[], rng: () => number, count: number): Question[] {
  const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
  return picked.map((province) => ({
    province,
    choices: shuffle([province, ...pickDistractors(province, pool, rng)], rng).map((p) => p.id),
  }));
}
