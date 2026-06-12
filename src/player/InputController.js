export class InputController {
  constructor(element) {
    this.element = element;
    this.keys = new Set();
    this.buttons = new Set();
    this.lookDelta = { x: 0, y: 0 };
    this.locked = false;
    window.addEventListener('keydown', (event) => this.keys.add(event.code));
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    window.addEventListener('mousedown', (event) => this.buttons.add(event.button));
    window.addEventListener('mouseup', (event) => this.buttons.delete(event.button));
    window.addEventListener('mousemove', (event) => {
      if (!this.locked) return;
      this.lookDelta.x += Math.max(-120, Math.min(120, event.movementX));
      this.lookDelta.y += Math.max(-120, Math.min(120, event.movementY));
    });
    window.addEventListener('blur', () => this.reset());
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.element;
      if (!this.locked) this.reset();
    });
  }

  isDown(code) {
    return this.keys.has(code);
  }

  consumeLook() {
    const delta = { ...this.lookDelta };
    this.lookDelta.x = 0;
    this.lookDelta.y = 0;
    return delta;
  }

  requestLock() {
    return this.element.requestPointerLock();
  }

  reset() {
    this.keys.clear();
    this.buttons.clear();
    this.lookDelta.x = 0;
    this.lookDelta.y = 0;
  }
}
