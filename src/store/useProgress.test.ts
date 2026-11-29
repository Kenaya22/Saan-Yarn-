import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => {}, removeItem: () => {} });
const { migrateProgress } = await import('./useProgress');

describe('migrateProgress', () => {
  it('upgrades v1 saves: single classic best becomes classic:easy, new settings get defaults', () => {
    const v1 = {
      lit: ['cebu'],
      best: { classic: 4200 },
      played: { classic: 3 },
      totals: { correct: 20, answered: 30, bestCombo: 6 },
      settings: { sound: false, haptics: true },
    };
    const v2 = migrateProgress(v1, 1);
    expect(v2.best).toEqual({ 'classic:easy': 4200 });
    expect(v2.lit).toEqual(['cebu']);
    expect(v2.settings).toEqual({ sound: false, music: true, haptics: true, difficulty: 'easy' });
    expect(v2.perProvince).toEqual({});
    expect(v2.daily.streak).toBe(0);
  });

  it('handles empty saves', () => {
    expect(migrateProgress(undefined, 0).best).toEqual({});
  });
});

describe('daily streaks', () => {
  it('counts consecutive days and resets after a missed day', async () => {
    const { useProgress, liveStreak } = await import('./useProgress');
    const p = useProgress.getState();
    p.reset();
    const round = (date: string) =>
      useProgress
        .getState()
        .recordRound({ mode: 'daily', difficulty: 'easy', score: 100, results: [], bestCombo: 0, date });
    expect(round('2026-11-27').streak).toBe(1);
    expect(round('2026-11-28').streak).toBe(2);
    expect(liveStreak(useProgress.getState().daily, '2026-11-29')).toBe(2);
    expect(liveStreak(useProgress.getState().daily, '2026-11-30')).toBe(0);
    expect(round('2026-11-30').streak).toBe(1);
    expect(useProgress.getState().daily.bestStreak).toBe(2);
  });
});
