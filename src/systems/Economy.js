import { GAME_CONFIG } from '../config/gameConfig.js';

export class Economy {
  constructor(balance = GAME_CONFIG.startingMoney) {
    this.balance = balance;
  }

  rewardKill({ headshot = false } = {}) {
    this.balance += GAME_CONFIG.killReward;
    if (headshot) this.balance += GAME_CONFIG.headshotBonus;
  }

  purchase(price) {
    if (price > this.balance) return false;
    this.balance -= price;
    return true;
  }

  reset() {
    this.balance = GAME_CONFIG.startingMoney;
  }
}

