export class HUD {
  constructor(root, events) {
    this.root = root;
    this.events = events;
    this.health = root.querySelector('[data-hud-health]');
    this.money = root.querySelector('[data-hud-money]');
    this.weapon = root.querySelector('[data-hud-weapon]');
    this.ammo = root.querySelector('[data-hud-ammo]');
    this.score = root.querySelector('[data-hud-score]');
    this.timer = root.querySelector('[data-hud-timer]');
    this.killfeed = root.querySelector('[data-killfeed]');
    this.hitMarker = root.querySelector('[data-hit-marker]');
    this.scope = root.querySelector('[data-scope]');
    events.on('hit-marker', ({ headshot }) => this.showHitMarker(headshot));
    events.on('scope', (visible) => this.scope.classList.toggle('visible', visible));
  }

  update({ health, money, weapon, ammo, playerScore, botsScore, timeRemaining }) {
    this.health.textContent = Math.ceil(health);
    this.money.textContent = `$ ${money}`;
    this.weapon.textContent = weapon.name;
    this.ammo.textContent = Number.isFinite(ammo.magazine)
      ? `${ammo.magazine} / ${ammo.reserve}`
      : '∞';
    this.score.textContent = `${playerScore}  :  ${botsScore}`;
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = Math.floor(timeRemaining % 60).toString().padStart(2, '0');
    this.timer.textContent = `${minutes}:${seconds}`;
  }

  feed(message, tone = 'neutral') {
    const item = document.createElement('div');
    item.className = `killfeed-item ${tone}`;
    item.textContent = message;
    this.killfeed.prepend(item);
    window.setTimeout(() => item.remove(), 3500);
  }

  showHitMarker(headshot) {
    this.hitMarker.classList.toggle('headshot', headshot);
    this.hitMarker.classList.remove('visible');
    void this.hitMarker.offsetWidth;
    this.hitMarker.classList.add('visible');
    window.setTimeout(() => this.hitMarker.classList.remove('visible'), 190);
  }
}
