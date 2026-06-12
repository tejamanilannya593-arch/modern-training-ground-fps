export class RecoilModel {
  constructor({ rise, max, recovery }) {
    this.rise = rise;
    this.max = max;
    this.recovery = recovery;
    this.value = 0;
  }

  fire() {
    this.value = Math.min(this.max, this.value + this.rise);
    return this.value;
  }

  update(deltaSeconds) {
    this.value = Math.max(0, this.value - this.recovery * deltaSeconds);
  }

  reset() {
    this.value = 0;
  }
}

