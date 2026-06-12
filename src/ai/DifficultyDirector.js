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
      pressure: this.pressure,
      reactionSeconds: 0.95 - this.pressure * 0.35,
      fireInterval: 0.72 - this.pressure * 0.22,
      aggression: 0.3 + this.pressure * 0.6,
      hearingRange: 8 + this.pressure * 10
    };
  }
}
