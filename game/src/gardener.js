// Sunpatch — Wren the gardener: walking the paths between the beds with
// the watering can in hand, and the can's tilt when water pours.

import { CANVAS_W, CANVAS_H, HUD_H, FOOT_H } from './config.js';

export function createGardener() {
  return { x: CANVAS_W / 2, y: 470, dir: 1, speed: 260, watering: 0, walkPhase: 0 };
}

/** Move Wren with WASD/arrows, kept inside the garden paths. */
export function moveGardener(gardener, input, dt) {
  let dx = 0;
  let dy = 0;
  if (input.keys['a'] || input.keys['arrowleft']) dx -= 1;
  if (input.keys['d'] || input.keys['arrowright']) dx += 1;
  if (input.keys['w'] || input.keys['arrowup']) dy -= 1;
  if (input.keys['s'] || input.keys['arrowdown']) dy += 1;
  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    gardener.x += (dx / len) * gardener.speed * dt;
    gardener.y += (dy / len) * gardener.speed * dt;
    gardener.dir = dx !== 0 ? Math.sign(dx) : gardener.dir;
    gardener.walkPhase += dt * 10;
  }
  gardener.x = Math.max(40, Math.min(CANVAS_W - 40, gardener.x));
  gardener.y = Math.max(HUD_H + 40, Math.min(CANVAS_H - FOOT_H - 30, gardener.y));
  if (gardener.watering > 0) gardener.watering -= dt;
}

/** Tip the can: the pour animation that plays while watering. */
export function tipWateringCan(gardener) {
  gardener.watering = 0.45;
}

/** The bed whose centre is nearest to Wren (the one Space acts on). */
export function nearestBed(gardener, beds) {
  let best = 0;
  let bestDist = Infinity;
  beds.forEach((bed, i) => {
    const d = Math.hypot(bed.cx - gardener.x, bed.cy - gardener.y);
    if (d < bestDist) { bestDist = d; best = i; }
  });
  return best;
}
