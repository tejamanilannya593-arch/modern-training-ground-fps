export function resolveDamage({ baseDamage, zone, headMultiplier = 4 }) {
  return zone === 'head' ? baseDamage * headMultiplier : baseDamage;
}

