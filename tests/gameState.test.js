import { describe, expect, it } from 'vitest';
import { GameState } from '../src/core/GameState.js';

describe('GameState', () => {
  it('ends when the player reaches the kill target', () => {
    const state = new GameState({ durationSeconds: 300, killTarget: 25 });

    for (let i = 0; i < 25; i += 1) state.recordKill('player');

    expect(state.winner).toBe('player');
    expect(state.ended).toBe(true);
  });

  it('selects the leader when time expires', () => {
    const state = new GameState({ durationSeconds: 1, killTarget: 25 });
    state.recordKill('bots');
    state.update(1.1);

    expect(state.winner).toBe('bots');
  });
});

