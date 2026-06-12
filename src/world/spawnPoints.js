const distanceSquared = (a, b) => {
  const dx = a.x - b.x;
  const dz = a.z - b.z;
  return dx * dx + dz * dz;
};

export function chooseSafestSpawn(spawns, enemies, isVisible) {
  if (spawns.length === 0) throw new Error('At least one spawn point is required');
  if (enemies.length === 0) return spawns[0];

  return spawns.reduce((best, spawn) => {
    const score = enemies.reduce((total, enemy) => {
      const visibilityPenalty = isVisible(enemy, spawn) ? 0.3 : 1;
      return total + distanceSquared(spawn, enemy) * visibilityPenalty;
    }, 0);
    return score > best.score ? { spawn, score } : best;
  }, { spawn: spawns[0], score: -Infinity }).spawn;
}
