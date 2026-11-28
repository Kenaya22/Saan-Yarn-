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
  });

  it('handles empty saves', () => {
    expect(migrateProgress(undefined, 0).best).toEqual({});
  });
});
