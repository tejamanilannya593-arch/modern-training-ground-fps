import { describe, expect, it } from 'vitest';
import { CollisionWorld } from '../src/world/CollisionWorld.js';

describe('CollisionWorld', () => {
  it('keeps the player inside map bounds', () => {
    const world = new CollisionWorld({ minX: -10, maxX: 10, minZ: -10, maxZ: 10 });

    const result = world.resolve({ x: 12, z: -15 }, 0.5);

    expect(result).toEqual({ x: 9.5, z: -9.5 });
  });

  it('pushes the player out of a static box', () => {
    const world = new CollisionWorld({ minX: -10, maxX: 10, minZ: -10, maxZ: 10 });
    world.addBox({ minX: -1, maxX: 1, minZ: -1, maxZ: 1 });

    const result = world.resolve({ x: 1.2, z: 0 }, 0.5);

    expect(result.x).toBeCloseTo(1.5);
    expect(result.z).toBe(0);
  });
});
