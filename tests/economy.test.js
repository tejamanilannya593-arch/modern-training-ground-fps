import { describe, expect, it } from 'vitest';
import { Economy } from '../src/systems/Economy.js';

describe('Economy', () => {
  it('awards kill and headshot bonuses', () => {
    const economy = new Economy(800);

    economy.rewardKill({ headshot: true });

    expect(economy.balance).toBe(1200);
  });

  it('rejects purchases the player cannot afford', () => {
    const economy = new Economy(800);

    expect(economy.purchase(900)).toBe(false);
    expect(economy.balance).toBe(800);
  });
});

