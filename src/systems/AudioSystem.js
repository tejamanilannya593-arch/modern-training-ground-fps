export class AudioSystem {
  constructor(contextFactory = globalThis.AudioContext ?? globalThis.webkitAudioContext ?? null) {
    this.contextFactory = contextFactory;
    this.context = null;
    this.enabled = false;
  }

  async enable() {
    if (!this.contextFactory) return false;
    this.context ??= new this.contextFactory();
    if (this.context.state === 'suspended') await this.context.resume();
    this.enabled = true;
    return true;
  }

  gunshot(weaponId) {
    if (!this.enabled) return;
    const profile = weaponId === 'sniper'
      ? { frequency: 75, duration: 0.24, gain: 0.36 }
      : weaponId === 'pistol'
        ? { frequency: 130, duration: 0.1, gain: 0.18 }
        : { frequency: 95, duration: 0.13, gain: 0.23 };
    this.#noise(profile);
  }

  hit() {
    if (!this.enabled) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    oscillator.type = 'square';
    oscillator.frequency.value = 960;
    gain.gain.setValueAtTime(0.04, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + 0.045);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + 0.05);
  }

  footstep(intensity = 0.03) {
    if (!this.enabled) return;
    this.#noise({ frequency: 55, duration: 0.045, gain: intensity });
  }

  #noise({ frequency, duration, gain }) {
    const oscillator = this.context.createOscillator();
    const volume = this.context.createGain();
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, this.context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency * 0.45), this.context.currentTime + duration);
    volume.gain.setValueAtTime(gain, this.context.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.0001, this.context.currentTime + duration);
    oscillator.connect(volume).connect(this.context.destination);
    oscillator.start();
    oscillator.stop(this.context.currentTime + duration);
  }
}
