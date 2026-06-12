const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export class CollisionWorld {
  constructor(bounds) {
    this.bounds = bounds;
    this.boxes = [];
  }

  addBox(box) {
    this.boxes.push(box);
  }

  resolve(position, radius) {
    const result = {
      x: clamp(position.x, this.bounds.minX + radius, this.bounds.maxX - radius),
      z: clamp(position.z, this.bounds.minZ + radius, this.bounds.maxZ - radius)
    };

    for (const box of this.boxes) {
      const closestX = clamp(result.x, box.minX, box.maxX);
      const closestZ = clamp(result.z, box.minZ, box.maxZ);
      let dx = result.x - closestX;
      let dz = result.z - closestZ;
      const distanceSquared = dx * dx + dz * dz;
      if (distanceSquared >= radius * radius) continue;

      if (distanceSquared > 0.000001) {
        const distance = Math.sqrt(distanceSquared);
        const push = radius - distance;
        result.x += dx / distance * push;
        result.z += dz / distance * push;
        continue;
      }

      const distances = [
        { axis: 'x', value: box.minX - radius, distance: Math.abs(result.x - box.minX) },
        { axis: 'x', value: box.maxX + radius, distance: Math.abs(result.x - box.maxX) },
        { axis: 'z', value: box.minZ - radius, distance: Math.abs(result.z - box.minZ) },
        { axis: 'z', value: box.maxZ + radius, distance: Math.abs(result.z - box.maxZ) }
      ].sort((a, b) => a.distance - b.distance);
      result[distances[0].axis] = distances[0].value;
    }

    return result;
  }

  hasLineOfSight(from, to) {
    return !this.boxes.some((box) => segmentIntersectsBox(from, to, box));
  }
}

function segmentIntersectsBox(from, to, box) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  let start = 0;
  let end = 1;

  for (const [origin, direction, min, max] of [
    [from.x, dx, box.minX, box.maxX],
    [from.z, dz, box.minZ, box.maxZ]
  ]) {
    if (Math.abs(direction) < 0.00001) {
      if (origin < min || origin > max) return false;
      continue;
    }
    const inverse = 1 / direction;
    const near = (min - origin) * inverse;
    const far = (max - origin) * inverse;
    start = Math.max(start, Math.min(near, far));
    end = Math.min(end, Math.max(near, far));
    if (start > end) return false;
  }
  return true;
}

