const MOVEMENT_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD']);

export function isMovementInputActive(keys) {
  return [...MOVEMENT_KEYS].some((key) => keys.has(key));
}

export function calculateShotSpread({ baseSpread, moving, recoil }) {
  const movementSpread = moving ? baseSpread * 1.75 : baseSpread;
  const recoilSpread = Math.min(recoil * 0.0018, 0.0075);
  return movementSpread + recoilSpread;
}
