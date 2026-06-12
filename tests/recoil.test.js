import { describe, expect, it } from 'vitest';
import { RecoilModel } from '../src/combat/RecoilModel.js';

describe('RecoilModel', () => {
  it('increases during a burst and recovers after firing stops', () => {
    const recoil = new RecoilModel({ rise: 0.18, max: 1.8, recovery: 2.5 });

    recoil.fire();
    recoil.fire();
    expect(recoil.value).toBeGreaterThan(0.18);

    recoil.update(1);
    expect(recoil.value).toBe(0);
  });
});

