import { describe, expect, it } from 'vitest';
import { calculateBotAccuracy, calculateBotDamage } from '../src/ai/AimModel.js';

describe('AimModel', () => {
  it('caps close-range accuracy and loses accuracy over distance', () => {
    const close = calculateBotAccuracy({ distance: 2, pressure: 1 });
    const far = calculateBotAccuracy({ distance: 18, pressure: 1 });

    expect(close).toBeLessThanOrEqual(0.62);
    expect(far).toBeLessThan(close);
    expect(far).toBeGreaterThanOrEqual(0.12);
  });

  it('keeps individual bot shots survivable', () => {
    expect(calculateBotDamage(0)).toBeGreaterThanOrEqual(5);
    expect(calculateBotDamage(1)).toBeLessThanOrEqual(10);
  });
});
