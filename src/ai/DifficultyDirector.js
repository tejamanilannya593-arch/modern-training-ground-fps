const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class DifficultyDirector {
  constructor() {
    this.pressure = 0.35;
  }

  recordPlayerKill() {
    this.pressure = clamp(this.pressure + 0.045, 0, 1);
  }

  recordPlayerDeath() {
    this.pressure = clamp(this.pressure - 0.12, 0, 1);
  }

  get parameters() {
    return {
      reactionSeconds: 0.75 - this.pressure * 0.48,
      aimError: 0.19 - this.pressure * 0.13,
      fireInterval: 0.55 - this.pressure * 0.25,
      aggression: 0.3 + this.pressure * 0.6,
      hearingRange: 8 + this.pressure * 10
    };
  }
}

