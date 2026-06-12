export class Player {
  constructor(movement) {
    this.movement = movement;
    this.health = 100;
    this.alive = true;
  }

  update(deltaSeconds, speedMultiplier) {
    if (!this.alive) return false;
    return this.movement.update(deltaSeconds, speedMultiplier);
  }

  damage(amount) {
    if (!this.alive) return false;
    this.health = Math.max(0, this.health - amount);
    if (this.health === 0) this.alive = false;
    return !this.alive;
  }

  respawn(spawn) {
    this.health = 100;
    this.alive = true;
    this.movement.teleport(spawn.x, spawn.z);
  }
}
