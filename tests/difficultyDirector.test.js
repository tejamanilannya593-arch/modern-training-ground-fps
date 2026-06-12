import { describe, expect, it } from 'vitest';
import { DifficultyDirector } from '../src/ai/DifficultyDirector.js';

describe('DifficultyDirector', () => {
  it('raises pressure after strong play and keeps it bounded', () => {
    const director = new DifficultyDirector();

    for (let i = 0; i < 20; i += 1) director.recordPlayerKill();

    expect(director.pressure).toBeGreaterThan(0.5);
    expect(director.pressure).toBeLessThanOrEqual(1);
  });

  it('reduces pressure after player deaths', () => {
    const director = new DifficultyDirector();
    for (let i = 0; i < 10; i += 1) director.recordPlayerKill();
    const before = director.pressure;

    director.recordPlayerDeath();

    expect(director.pressure).toBeLessThan(before);
  });
});

