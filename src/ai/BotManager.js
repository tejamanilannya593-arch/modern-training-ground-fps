import { Bot } from './Bot.js';
import { chooseSafestSpawn } from '../world/spawnPoints.js';

export class BotManager {
  constructor({ scene, collision, ground, events, director }) {
    this.scene = scene;
    this.collision = collision;
    this.ground = ground;
    this.events = events;
    this.director = director;
    const spawns = ground.spawnPoints.filter((spawn) => spawn.team === 'bots');
    this.bots = Array.from({ length: 5 }, (_, index) => new Bot({
      id: `BOT-${index + 1}`,
      scene,
      collision,
      navPoints: ground.navPoints,
      spawn: spawns[index % spawns.length],
      events
    }));
  }

  get hitTargets() {
    return this.bots.flatMap((bot) => bot.hitTargets);
  }

  update(deltaSeconds, player) {
    const parameters = this.director.parameters;
    for (const bot of this.bots) bot.update(deltaSeconds, player, parameters);
  }

  respawn(bot, playerPosition) {
    const spawns = this.ground.spawnPoints.filter((spawn) => spawn.team === 'bots');
    const spawn = chooseSafestSpawn(spawns, [playerPosition], (enemy, point) => this.collision.hasLineOfSight(enemy, point));
    bot.respawn(spawn);
  }
}
