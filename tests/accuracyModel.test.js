import { describe, expect, it } from 'vitest';
import { calculateShotSpread, isMovementInputActive } from '../src/combat/AccuracyModel.js';

describe('AccuracyModel', () => {
  it('only treats directional movement keys as movement', () => {
    expect(isMovementInputActive(new Set(['KeyR']))).toBe(false);
    expect(isMovementInputActive(new Set(['Digit2']))).toBe(false);
    expect(isMovementInputActive(new Set(['KeyW']))).toBe(true);
  });

  it('keeps the first stationary shots accurate and caps sustained recoil spread', () => {
    const baseSpread = 0.0045;

    expect(calculateShotSpread({ baseSpread, moving: false, recoil: 0 })).toBe(baseSpread);
    expect(calculateShotSpread({ baseSpread, moving: true, recoil: 0 })).toBeGreaterThan(baseSpread);
    expect(calculateShotSpread({ baseSpread, moving: false, recoil: 20 })).toBeLessThanOrEqual(0.012);
  });
});
