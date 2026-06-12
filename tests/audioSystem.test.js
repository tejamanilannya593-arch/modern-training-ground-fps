import { describe, expect, it } from 'vitest';
import { AudioSystem } from '../src/systems/AudioSystem.js';

describe('AudioSystem', () => {
  it('allows the game to continue when Web Audio is unavailable', async () => {
    const audio = new AudioSystem(null);

    await expect(audio.enable()).resolves.toBe(false);
    expect(audio.enabled).toBe(false);
  });
});
