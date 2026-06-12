export const WEAPONS = Object.freeze({
  pistol: {
    id: 'pistol', name: 'P9 手枪', price: 0, damage: 28, fireRate: 3.8, magazine: 12,
    reserve: 48, reload: 1.35, spread: 0.0028, recoil: 0.04, range: 55, automatic: false, speed: 1
  },
  rifle: {
    id: 'rifle', name: 'AR-4 步枪', price: 2700, damage: 31, fireRate: 9.5, magazine: 30,
    reserve: 90, reload: 2.25, spread: 0.0045, recoil: 0.065, range: 72, automatic: true, speed: 0.96
  },
  smg: {
    id: 'smg', name: 'VX 冲锋枪', price: 1450, damage: 20, fireRate: 13, magazine: 32,
    reserve: 96, reload: 1.8, spread: 0.0085, recoil: 0.045, range: 42, automatic: true, speed: 1.03
  },
  sniper: {
    id: 'sniper', name: 'M90 狙击枪', price: 4750, damage: 86, fireRate: 0.85, magazine: 5,
    reserve: 20, reload: 2.8, spread: 0.0005, recoil: 0.16, range: 110, automatic: false, speed: 0.86
  },
  knife: {
    id: 'knife', name: '战术刀', price: 0, damage: 55, fireRate: 1.4, magazine: Infinity,
    reserve: Infinity, reload: 0, spread: 0, recoil: 0, range: 2.2, automatic: false, speed: 1.12
  }
});

export const WEAPON_ORDER = ['pistol', 'rifle', 'smg', 'sniper', 'knife'];
