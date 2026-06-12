export class MenuController {
  constructor(root, onStart, onResume, onRestart, onQuality, onSensitivity) {
    this.root = root;
    this.main = root.querySelector('[data-menu-main]');
    this.pause = root.querySelector('[data-menu-pause]');
    this.ended = root.querySelector('[data-menu-ended]');
    this.result = root.querySelector('[data-result]');
    root.querySelector('[data-start]').addEventListener('click', onStart);
    root.querySelector('[data-resume]').addEventListener('click', onResume);
    root.querySelector('[data-restart]').addEventListener('click', onRestart);
    root.querySelector('[data-quality]').addEventListener('change', (event) => onQuality(event.target.value));
    for (const input of root.querySelectorAll('[data-sensitivity]')) {
      input.addEventListener('input', (event) => {
        const value = Number(event.target.value);
        for (const linked of root.querySelectorAll('[data-sensitivity]')) linked.value = value;
        for (const output of root.querySelectorAll('[data-sensitivity-value]')) output.textContent = value.toFixed(1);
        onSensitivity(value);
      });
    }
  }

  hideAll() {
    this.main.classList.remove('visible');
    this.pause.classList.remove('visible');
    this.ended.classList.remove('visible');
  }

  showPause() {
    this.hideAll();
    this.pause.classList.add('visible');
  }

  showResult(text) {
    this.hideAll();
    this.result.textContent = text;
    this.ended.classList.add('visible');
  }
}
