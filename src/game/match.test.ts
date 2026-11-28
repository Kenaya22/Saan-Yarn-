import { describe, expect, it } from 'vitest';
import { matchProvince, normalize, suggest } from './match';
import { PROVINCES } from './provinces';

const name = (s: string) => matchProvince(s, PROVINCES)?.name;

describe('matchProvince', () => {
  it('ignores case, accents, spaces and punctuation', () => {
    expect(name('cebu')).toBe('Cebu');
    expect(name('  NUEVA   ECIJA ')).toBe('Nueva Ecija');
    expect(name('tawitawi')).toBe('Tawi-Tawi');
    expect(name('Tawi Tawi')).toBe('Tawi-Tawi');
    expect(name('zamboanga del sur')).toBe('Zamboanga del Sur');
  });

  it('accepts common aliases', () => {
    expect(name('Mt. Province')).toBe('Mountain Province');
    expect(name('CamSur')).toBe('Camarines Sur');
    expect(name('North Cotabato')).toBe('Cotabato');
    expect(name('Compostela Valley')).toBe('Davao de Oro');
  });

  it('does not accept partial names', () => {
    expect(name('Davao')).toBeUndefined();
    expect(name('')).toBeUndefined();
  });
});

describe('suggest', () => {
  it('puts prefix matches first', () => {
    const s = suggest('dav', PROVINCES).map((p) => p.name);
    expect(s.slice(0, 5).every((n) => n.startsWith('Davao'))).toBe(true);
  });

  it('matches later words and caps results', () => {
    expect(suggest('sur', PROVINCES).length).toBeLessThanOrEqual(6);
    expect(suggest('sur', PROVINCES).map((p) => p.name)).toContain('Surigao del Norte');
    expect(suggest('oriental', PROVINCES, 10).map((p) => p.name)).toContain('Negros Oriental');
  });

  it('normalizes', () => {
    expect(normalize('Peñablanca’s')).toBe('penablanca s');
  });
});
