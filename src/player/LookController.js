const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class LookController {
  constructor({ sensitivity = 1, maxFrameDelta = 80, smoothing = 18 } = {}) {
    this.sensitivity = sensitivity;
    this.maxFrameDelta = maxFrameDelta;
    this.smoothing = smoothing;
    this.smoothed = { x: 0, y: 0 };
  }

  setSensitivity(value) {
    this.sensitivity = clamp(Number(value) || 1, 0.2, 3);
  }

  update(rawDelta, deltaSeconds) {
    const target = {
      x: clamp(rawDelta.x * this.sensitivity, -this.maxFrameDelta, this.maxFrameDelta),
      y: clamp(rawDelta.y * this.sensitivity, -this.maxFrameDelta, this.maxFrameDelta)
    };
    if (this.smoothing <= 0) return target;
    const blend = 1 - Math.exp(-this.smoothing * deltaSeconds);
    this.smoothed.x += (target.x - this.smoothed.x) * blend;
    this.smoothed.y += (target.y - this.smoothed.y) * blend;
    if (Math.abs(this.smoothed.x) < 0.01) this.smoothed.x = 0;
    if (Math.abs(this.smoothed.y) < 0.01) this.smoothed.y = 0;
    return { ...this.smoothed };
  }

  reset() {
    this.smoothed.x = 0;
    this.smoothed.y = 0;
  }
}

