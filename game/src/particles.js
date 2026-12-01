// Sunpatch — particles: water droplets, harvest sparkles and drifting
// leaves that make planting, watering and harvesting answer at once.

export function createParticles() {
  return [];
}

/** A burst of blue droplets where the can pours. */
export function burstWater(particles, x, y) {
  for (let i = 0; i < 14; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 26, y,
      vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 90,
      life: 0.6, max: 0.6, size: 3 + Math.random() * 3, color: '#4aa8ff',
    });
  }
}

/** Golden sparkles where a crop is picked. */
export function burstHarvest(particles, x, y) {
  for (let i = 0; i < 16; i++) {
    const angle = Math.random() * Math.PI * 2;
    particles.push({
      x, y,
      vx: Math.cos(angle) * (40 + Math.random() * 80),
      vy: Math.sin(angle) * (40 + Math.random() * 80) - 40,
      life: 0.8, max: 0.8, size: 2 + Math.random() * 3, color: '#ffd94a',
    });
  }
}

/** A leaf that drifts across the garden on the wind. */
export function spawnLeaf(particles, width) {
  particles.push({
    x: Math.random() * width, y: -10,
    vx: 20 + Math.random() * 30, vy: 30 + Math.random() * 30,
    life: 6, max: 6, size: 6 + Math.random() * 5, color: '#e8a13c', leaf: true,
  });
}

/** Advance every particle one frame; dead ones are dropped. */
export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.leaf) p.vx = 20 + Math.sin(p.life * 3) * 25;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
