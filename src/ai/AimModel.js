const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function calculateBotAccuracy({ distance, pressure }) {
  const closeRangeAccuracy = 0.42 + pressure * 0.2;
  return clamp(closeRangeAccuracy - Math.max(0, distance - 2) * 0.022, 0.12, 0.62);
}

export function calculateBotDamage(randomValue = Math.random()) {
  return 5 + clamp(randomValue, 0, 1) * 5;
}
