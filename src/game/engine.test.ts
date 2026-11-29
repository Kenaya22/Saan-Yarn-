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

  it('never repeats a clue across provinces', () => {
    const all = PROVINCES.flatMap((p) => p.clues);
    expect(new Set(all).size).toBe(all.length);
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

describe('share grid', async () => {
  const { emojiGrid, dailyShareText } = await import('./share');
  it('maps clue used to colors', () => {
    expect(
      emojiGrid([
        { provinceId: 'a', correct: true, clueIndex: 0, points: 1 },
        { provinceId: 'b', correct: true, clueIndex: 1, points: 1 },
        { provinceId: 'c', correct: true, clueIndex: 2, points: 1 },
        { provinceId: 'd', correct: false, clueIndex: 2, points: 0 },
      ]),
    ).toBe('🟩🟨🟧⬛');
    const t = dailyShareText({
      date: '2026-11-28',
      grid: '🟩',
      correct: 1,
      total: 5,
      score: 1234,
      streak: 3,
      url: 'u',
    });
    expect(t).toContain('Nov 28, 2026');
    expect(t).toContain('1,234 pts');
    expect(t).toContain('3-day streak');
  });
});
