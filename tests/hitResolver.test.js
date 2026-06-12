import { describe, expect, it } from 'vitest';
import { resolveDamage } from '../src/combat/HitResolver.js';

describe('resolveDamage', () => {
  it('applies the headshot multiplier', () => {
    expect(resolveDamage({ baseDamage: 30, zone: 'head', headMultiplier: 4 })).toBe(120);
    expect(resolveDamage({ baseDamage: 30, zone: 'body', headMultiplier: 4 })).toBe(30);
  });
});

