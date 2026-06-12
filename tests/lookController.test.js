import { describe, expect, it } from 'vitest';
import { LookController } from '../src/player/LookController.js';

describe('LookController', () => {
  it('clamps extreme single-frame rotation input', () => {
    const look = new LookController({ sensitivity: 1, maxFrameDelta: 80, smoothing: 0 });

    const result = look.update({ x: 1000, y: -1000 }, 1 / 60);

    expect(result.x).toBe(80);
    expect(result.y).toBe(-80);
  });

  it('applies sensitivity to normal mouse input', () => {
    const look = new LookController({ sensitivity: 2, maxFrameDelta: 80, smoothing: 0 });

    const result = look.update({ x: 12, y: -8 }, 1 / 60);

    expect(result).toEqual({ x: 24, y: -16 });
  });

  it('smooths large changes across frames', () => {
    const look = new LookController({ sensitivity: 1, maxFrameDelta: 80, smoothing: 18 });

    const first = look.update({ x: 60, y: 0 }, 1 / 60);
    const second = look.update({ x: 0, y: 0 }, 1 / 60);

    expect(first.x).toBeGreaterThan(0);
    expect(first.x).toBeLessThan(60);
    expect(second.x).toBeGreaterThan(0);
    expect(second.x).toBeLessThan(first.x);
  });
});
