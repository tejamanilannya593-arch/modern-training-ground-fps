export class Radar {
  constructor(canvas, bounds) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.bounds = bounds;
  }

  draw(player, bots) {
    const context = this.context;
    context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    context.fillStyle = 'rgba(10, 18, 21, 0.78)';
    context.beginPath();
    context.arc(64, 64, 61, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(176, 196, 199, 0.58)';
    context.lineWidth = 2;
    context.stroke();
    context.strokeStyle = 'rgba(167, 181, 179, 0.2)';
    context.strokeRect(19, 25, 90, 78);
    this.#point(player.movement.position, '#67d8ff', 4);
    for (const bot of bots) {
      if (!bot.alive) continue;
      const dx = bot.position.x - player.movement.position.x;
      const dz = bot.position.z - player.movement.position.z;
      if (Math.hypot(dx, dz) < 13) this.#point(bot.position, '#ff6f62', 3);
    }
  }

  #point(position, color, radius) {
    const x = (position.x - this.bounds.minX) / (this.bounds.maxX - this.bounds.minX) * 90 + 19;
    const y = (position.z - this.bounds.minZ) / (this.bounds.maxZ - this.bounds.minZ) * 78 + 25;
    this.context.fillStyle = color;
    this.context.beginPath();
    this.context.arc(x, y, radius, 0, Math.PI * 2);
    this.context.fill();
  }
}

