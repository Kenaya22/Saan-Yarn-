import { describe, expect, it } from 'vitest';
import { buildRound } from './engine';
import { mulberry32 } from './rng';
import { PROVINCES } from './provinces';

describe('province data', () => {
  it('has 82 provinces with unique ids, 3 clues and a fact each', () => {
    expect(PROVINCES).toHaveLength(82);
    expect(new Set(PROVINCES.map((p) => p.id)).size).toBe(82);
    for (const p of PROVINCES) {
      expect(p.clues).toHaveLength(3);
      expect(p.fact.length).toBeGreaterThan(10);
    }
  });
});

describe('buildRound', () => {
  it('makes 10 distinct questions with 4 distinct choices including the answer', () => {
    for (let seed = 1; seed < 50; seed++) {
      const round = buildRound(PROVINCES, mulberry32(seed), 10);
      expect(round).toHaveLength(10);
      expect(new Set(round.map((q) => q.province.id)).size).toBe(10);
      for (const q of round) {
        expect(q.choices).toHaveLength(4);
        expect(new Set(q.choices).size).toBe(4);
        expect(q.choices).toContain(q.province.id);
      }
    }
  });

  it('is deterministic for a given seed', () => {
    const a = buildRound(PROVINCES, mulberry32(42), 10);
    const b = buildRound(PROVINCES, mulberry32(42), 10);
    expect(a).toEqual(b);
  });
});
