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
  beforeEach(() => g().start('easy', mulberry32(7)));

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
