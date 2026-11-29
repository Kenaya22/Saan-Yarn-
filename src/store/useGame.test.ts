import { beforeEach, describe, expect, it, vi } from 'vitest';

// The progress store persists to localStorage; give it an in-memory one.
const mem = new Map<string, string>();
vi.stubGlobal('localStorage', {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
});

const { useGame } = await import('./useGame');
const { mulberry32 } = await import('../game/rng');

const g = () => useGame.getState();
const answer = () => g().questions[g().index].province.id;
const wrong = () => g().questions[g().index].choices.find((c) => c !== answer() && !g().ruledOut.includes(c))!;

describe('game flow', () => {
  beforeEach(() => g().start({ difficulty: 'easy', rng: mulberry32(7) }));

  it('correct on clue 1 with full time scores 400', () => {
    g().pick(answer());
    expect(g().phase).toBe('feedback');
    expect(g().score).toBe(400);
  });

  it('a wrong pick rules the choice out and reveals the next clue', () => {
    const w = wrong();
    g().tick(5000);
    g().pick(w);
    expect(g().ruledOut).toContain(w);
    expect(g().clueIndex).toBe(1);
    expect(g().elapsedMs).toBe(0);
    g().pick(answer());
    expect(g().score).toBe(300); // 200 + 20s × 5
  });

  it('running out of time on clue 3 is a miss that resets the combo', () => {
    g().pick(answer());
    g().next();
    expect(g().streak).toBe(1);
    g().tick(20_000);
    g().tick(20_000);
    expect(g().clueIndex).toBe(2);
    g().tick(20_000);
    expect(g().phase).toBe('feedback');
    expect(g().feedback?.correct).toBe(false);
    expect(g().streak).toBe(0);
  });

  it('pausing stops the clock', () => {
    g().setPaused(true);
    g().tick(10_000);
    expect(g().elapsedMs).toBe(0);
  });

  it('a perfect round applies combo and the 1,000 bonus', () => {
    for (let i = 0; i < 10; i++) {
      g().pick(answer());
      g().next();
    }
    expect(g().phase).toBe('results');
    // 400 × (1, 1.25, 1.5, 1.75, 2, 2, 2, 2, 2, 2) = 400 × 17.5 = 7000, + 1000
    expect(g().score).toBe(8000);
    expect(g().bonus).toBe(1000);
  });
});

describe('other modes', () => {
  it('daily gives the same 5 questions for the same date', () => {
    g().start({ mode: 'daily', date: '2026-11-28' });
    const a = g().questions.map((q) => [q.province.id, q.choices]);
    g().start({ mode: 'daily', date: '2026-11-28', rng: mulberry32(999) });
    const b = g().questions.map((q) => [q.province.id, q.choices]);
    g().start({ mode: 'daily', date: '2026-11-29' });
    const c = g().questions.map((q) => q.province.id);
    expect(a).toHaveLength(5);
    expect(a).toEqual(b);
    expect(c).not.toEqual(a.map((x) => x[0]));
  });

  it('region run asks every province in the region once', () => {
    g().start({ mode: 'region', region: 'Bicol Region', rng: mulberry32(3) });
    const ids = g().questions.map((q) => q.province.region);
    expect(ids).toHaveLength(6);
    expect(new Set(ids)).toEqual(new Set(['Bicol Region']));
  });

  it('speed mode: one clue, instant next question, ends at 60 s', () => {
    g().start({ mode: 'speed', rng: mulberry32(5) });
    expect(g().clueIndex).toBe(2);
    g().pick(answer());
    expect(g().phase).toBe('playing');
    expect(g().index).toBe(1);
    expect(g().score).toBe(100);
    g().pick(answer());
    expect(g().score).toBe(225); // 100 + 100 × 1.25
    g().pick(wrong());
    expect(g().streak).toBe(0);
    expect(g().results).toHaveLength(3);
    g().tick(30_000);
    g().tick(30_000);
    expect(g().phase).toBe('results');
    expect(g().results.filter((r) => r.correct)).toHaveLength(2);
  });
});
