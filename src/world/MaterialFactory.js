import * as THREE from 'three';

const PRESETS = {
  concrete: { color: 0x777d7c, roughness: 0.94, metalness: 0.02, noise: 0.18 },
  darkConcrete: { color: 0x4c5353, roughness: 0.96, metalness: 0.01, noise: 0.14 },
  metal: { color: 0x45564e, roughness: 0.56, metalness: 0.72, noise: 0.12 },
  rust: { color: 0x705343, roughness: 0.78, metalness: 0.42, noise: 0.2 },
  wood: { color: 0x725d42, roughness: 0.86, metalness: 0, noise: 0.2 },
  rubber: { color: 0x202425, roughness: 0.98, metalness: 0, noise: 0.08 },
  warning: { color: 0xc6a447, roughness: 0.68, metalness: 0.28, noise: 0.12 }
};

export class MaterialFactory {
  constructor() {
    this.cache = new Map();
  }

  get(name) {
    if (this.cache.has(name)) return this.cache.get(name);
    const preset = PRESETS[name] ?? PRESETS.concrete;
    const material = new THREE.MeshStandardMaterial({
      color: preset.color,
      roughness: preset.roughness,
      metalness: preset.metalness,
      map: createNoiseTexture(preset.color, preset.noise),
      emissive: new THREE.Color(preset.color).multiplyScalar(0.3),
      emissiveIntensity: 0.8
    });
    this.cache.set(name, material);
    return material;
  }
}

function createNoiseTexture(color, intensity) {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const context = canvas.getContext('2d');
  const base = new THREE.Color(color);
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = 0; x < canvas.width; x += 1) {
      const variation = 1 + (Math.random() - 0.5) * intensity;
      const r = Math.round(base.r * 255 * variation);
      const g = Math.round(base.g * 255 * variation);
      const b = Math.round(base.b * 255 * variation);
      context.fillStyle = `rgb(${r},${g},${b})`;
      context.fillRect(x, y, 1, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
