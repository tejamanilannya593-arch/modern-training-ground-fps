import { WEAPONS } from '../config/weaponConfig.js';

export class BuyMenu {
  constructor(element, onBuy, onDeploy) {
    this.element = element;
    this.list = element.querySelector('[data-buy-list]');
    this.balance = element.querySelector('[data-buy-balance]');
    this.status = element.querySelector('[data-buy-status]');
    this.onBuy = onBuy;
    element.querySelector('[data-deploy]').addEventListener('click', onDeploy);
    this.list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-buy]');
      if (!button) return;
      onBuy(button.dataset.buy);
    });
  }

  show(snapshot, money, status = '选择装备后部署') {
    this.element.classList.add('visible');
    this.balance.textContent = `$ ${money}`;
    this.status.textContent = status;
    this.list.innerHTML = Object.values(WEAPONS)
      .filter((weapon) => weapon.id !== 'knife' && weapon.id !== 'pistol')
      .map((weapon) => `
        <button class="buy-card ${snapshot.owned.includes(weapon.id) ? 'owned' : ''}" data-buy="${weapon.id}">
          <span>${weapon.name}</span>
          <strong>$ ${weapon.price}</strong>
          <small>${weapon.damage} 伤害 · ${weapon.magazine} 发</small>
        </button>
      `).join('');
  }

  hide() {
    this.element.classList.remove('visible');
  }

  message(text) {
    this.status.textContent = text;
  }
}

