import { describe, expect, it } from 'vitest';
import { comboMultiplier, perfectBonus, questionPoints, revealCost, secondsLeft, starsFor } from './scoring';

describe('scoring', () => {
  it('base points per clue plus 5 per second left', () => {
    expect(questionPoints(0, 20, 1)).toBe(400);
    expect(questionPoints(1, 10, 1)).toBe(250);
    expect(questionPoints(2, 0, 1)).toBe(100);
  });

  it('combo grows +0.25 per consecutive correct, capped at x2', () => {
    expect([1, 2, 3, 4, 5, 6, 9].map(comboMultiplier)).toEqual([1, 1.25, 1.5, 1.75, 2, 2, 2]);
    expect(questionPoints(0, 20, 3)).toBe(600);
    expect(questionPoints(0, 20, 10)).toBe(800);
  });

  it('seconds left rounds up and never goes negative', () => {
    expect(secondsLeft(0)).toBe(20);
    expect(secondsLeft(500)).toBe(20);
    expect(secondsLeft(19_001)).toBe(1);
    expect(secondsLeft(25_000)).toBe(0);
  });

  it('reveal costs 100 for each clue step', () => {
    expect(revealCost(0)).toBe(100);
    expect(revealCost(1)).toBe(100);
    expect(revealCost(2)).toBe(0);
  });

  it('stars: 5 → 1, 8 → 2, 10 → 3', () => {
    expect([0, 4, 5, 7, 8, 9, 10].map(starsFor)).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });

  it('perfect bonus only on 10/10', () => {
    expect(perfectBonus(10, 10)).toBe(1000);
    expect(perfectBonus(9, 10)).toBe(0);
  });
});
