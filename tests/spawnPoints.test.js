import { describe, expect, it } from 'vitest';
import { chooseSafestSpawn } from '../src/world/spawnPoints.js';

describe('chooseSafestSpawn', () => {
  it('selects the spawn farthest from visible enemies', () => {
    const spawn = chooseSafestSpawn(
      [{ id: 'near', x: 1, z: 0 }, { id: 'far', x: 20, z: 0 }],
      [{ x: 0, z: 0 }],
      () => true
    );

    expect(spawn.id).toBe('far');
  });
});
