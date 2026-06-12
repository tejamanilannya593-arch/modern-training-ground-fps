import { GAME_CONFIG } from '../config/gameConfig.js';
import { WEAPONS } from '../config/weaponConfig.js';
import { GameState } from './GameState.js';
import { EventBus } from './EventBus.js';
import { World } from '../world/World.js';
import { InputController } from '../player/InputController.js';
import { PlayerMovement } from '../player/PlayerMovement.js';
import { Player } from '../player/Player.js';
import { Economy } from '../systems/Economy.js';
import { AudioSystem } from '../systems/AudioSystem.js';
import { EffectsSystem } from '../systems/EffectsSystem.js';
import { WeaponSystem } from '../combat/WeaponSystem.js';
import { DifficultyDirector } from '../ai/DifficultyDirector.js';
import { BotManager } from '../ai/BotManager.js';
import { chooseSafestSpawn } from '../world/spawnPoints.js';
import { HUD } from '../ui/HUD.js';
import { Radar } from '../ui/Radar.js';
import { BuyMenu } from '../ui/BuyMenu.js';
import { MenuController } from '../ui/MenuController.js';

export class Game {
  constructor(root) {
    this.root = root;
    this.events = new EventBus();
    this.world = new World(root.querySelector('[data-world]'));
    this.input = new InputController(this.world.renderer.domElement);
    this.movement = new PlayerMovement(this.world.camera, this.input, this.world.collision);
    const savedSensitivity = Number(localStorage.getItem('fps-sensitivity')) || 1;
    this.movement.setSensitivity(savedSensitivity);
    this.player = new Player(this.movement);
    this.economy = new Economy();
    this.audio = new AudioSystem();
    this.effects = new EffectsSystem(this.world.scene, this.events);
    this.director = new DifficultyDirector();
    this.bots = new BotManager({
      scene: this.world.scene,
      collision: this.world.collision,
      ground: this.world.ground,
      events: this.events,
      director: this.director
    });
    this.weapons = new WeaponSystem({
      camera: this.world.camera,
      scene: this.world.scene,
      input: this.input,
      events: this.events,
      effects: this.effects,
      audio: this.audio
    });
    this.state = new GameState(GAME_CONFIG);
    this.mode = 'menu';
    this.lastFrameAt = performance.now() / 1000;
    this.respawnAt = 0;
    this.nextFootstepAt = 0;
    this.hud = new HUD(root, this.events);
    this.radar = new Radar(root.querySelector('[data-radar]'), this.world.collision.bounds);
    this.buyMenu = new BuyMenu(
      root.querySelector('[data-buy-menu]'),
      (id) => this.buy(id),
      () => this.deploy()
    );
    this.menu = new MenuController(
      root,
      () => this.openBuy(),
      () => this.resume(),
      () => this.restart(),
      (quality) => this.world.quality.apply(quality),
      (sensitivity) => {
        this.movement.setSensitivity(sensitivity);
        localStorage.setItem('fps-sensitivity', String(sensitivity));
      }
    );
    for (const input of root.querySelectorAll('[data-sensitivity]')) input.value = savedSensitivity;
    for (const output of root.querySelectorAll('[data-sensitivity-value]')) output.textContent = savedSensitivity.toFixed(1);
    this.#bindEvents();
    this.#animate();
  }

  openBuy(status, live = false) {
    void this.audio.enable();
    this.mode = live ? 'buying-live' : 'buying';
    document.exitPointerLock?.();
    this.menu.hideAll();
    this.buyMenu.show(this.weapons.snapshot(), this.economy.balance, status);
  }

  buy(id) {
    const weapon = WEAPONS[id];
    if (!weapon) return;
    if (this.weapons.owned.has(id)) {
      this.weapons.select(id);
      this.buyMenu.message(`${weapon.name} 已装备`);
      return;
    }
    if (!this.economy.purchase(weapon.price)) {
      this.buyMenu.message('金币不足');
      return;
    }
    this.weapons.buy(id);
    this.buyMenu.show(this.weapons.snapshot(), this.economy.balance, `${weapon.name} 购买成功`);
  }

  deploy() {
    if (!this.player.alive) return;
    this.buyMenu.hide();
    this.mode = 'playing';
    this.input.requestLock();
  }

  pause() {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.menu.showPause();
  }

  resume() {
    this.menu.hideAll();
    this.mode = 'playing';
    this.input.requestLock();
  }

  restart() {
    window.location.reload();
  }

  #bindEvents() {
    window.addEventListener('keydown', (event) => {
      if (event.code === 'KeyB' && this.mode === 'playing') this.openBuy('采购期间战斗仍会继续', true);
    });
    document.addEventListener('pointerlockchange', () => {
      if (!this.input.locked && this.mode === 'playing') this.pause();
    });
    this.events.on('bot-killed', ({ bot, headshot }) => {
      this.state.recordKill('player');
      this.economy.rewardKill({ headshot });
      this.director.recordPlayerKill();
      this.hud.feed(`YOU ▸ ${bot.id}${headshot ? '  爆头' : ''}`, headshot ? 'good' : 'neutral');
      window.setTimeout(() => this.bots.respawn(bot, this.player.movement.position), 2600);
    });
    this.events.on('player-killed', ({ bot }) => {
      this.state.recordKill('bots');
      this.director.recordPlayerDeath();
      this.hud.feed(`${bot.id} ▸ YOU`, 'bad');
      this.mode = 'respawning';
      this.respawnAt = performance.now() / 1000 + GAME_CONFIG.respawnDelaySeconds;
      document.exitPointerLock?.();
      this.openBuy(`阵亡，${GAME_CONFIG.respawnDelaySeconds} 秒后可重新部署`);
    });
  }

  #animate() {
    requestAnimationFrame(() => this.#animate());
    const time = performance.now() / 1000;
    const delta = Math.min(time - this.lastFrameAt, 0.05);
    this.lastFrameAt = time;

    if (this.mode === 'playing' || this.mode === 'buying-live') {
      this.state.update(delta);
      const moved = this.player.update(delta, this.weapons.current.speed);
      this.weapons.update(time, delta, [...this.world.ground.shotBlockers, ...this.bots.hitTargets]);
      this.bots.update(delta, this.player);
      if (moved && time > this.nextFootstepAt) {
        this.nextFootstepAt = time + (this.input.isDown('ShiftLeft') ? 0.62 : 0.38);
        this.audio.footstep(this.input.isDown('ShiftLeft') ? 0.012 : 0.026);
      }
      if (this.state.ended) this.#end();
    }

    if (this.mode === 'buying' && !this.player.alive && time >= this.respawnAt) {
      this.#respawnPlayer();
      this.buyMenu.message('已重生，选择装备后部署');
    }

    this.effects.update(delta);
    this.radar.draw(this.player, this.bots.bots);
    this.hud.update({
      health: this.player.health,
      money: this.economy.balance,
      weapon: this.weapons.current,
      ammo: this.weapons.ammo,
      playerScore: this.state.scores.player,
      botsScore: this.state.scores.bots,
      timeRemaining: this.state.timeRemaining
    });
    this.world.render();
  }

  #respawnPlayer() {
    const spawns = this.world.ground.spawnPoints.filter((spawn) => spawn.team === 'player');
    const enemies = this.bots.bots.filter((bot) => bot.alive).map((bot) => bot.position);
    const spawn = chooseSafestSpawn(spawns, enemies, (enemy, point) => this.world.collision.hasLineOfSight(enemy, point));
    this.player.respawn(spawn);
  }

  #end() {
    this.mode = 'ended';
    document.exitPointerLock?.();
    const text = this.state.winner === 'draw'
      ? '平局'
      : this.state.winner === 'player' ? '任务完成：你获胜' : '任务失败：AI 获胜';
    this.menu.showResult(`${text} · ${this.state.scores.player} : ${this.state.scores.bots}`);
  }
}
