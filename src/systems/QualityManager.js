export const QUALITY_PRESETS = Object.freeze({
  low: { pixelRatio: 1, shadows: false, particles: 0.4 },
  medium: { pixelRatio: 1.25, shadows: true, particles: 0.7 },
  high: { pixelRatio: 1.75, shadows: true, particles: 1 }
});

export class QualityManager {
  constructor(renderer, level = 'medium') {
    this.renderer = renderer;
    this.level = level;
    this.apply(level);
  }

  apply(level) {
    const preset = QUALITY_PRESETS[level] ?? QUALITY_PRESETS.medium;
    this.level = level in QUALITY_PRESETS ? level : 'medium';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, preset.pixelRatio));
    this.renderer.shadowMap.enabled = preset.shadows;
    return preset;
  }
}

