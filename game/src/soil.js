// Sunpatch — soil and water: the watering can, moisture that carries
// between days, and weather that waters or dries the beds.

import { WEATHER } from './config.js';

/** Water one slot with the can. Returns true when water was poured. */
export function waterSoil(state, bedIndex, slotIndex) {
  const plant = state.beds[bedIndex].plants[slotIndex];
  if (!plant.crop || !plant.alive) {
    state.message = 'Nothing planted here — plant a seed first (1–4, then Space).';
    return false;
  }
  if (plant.watered) {
    state.message = 'Already watered — this soil is moist until tomorrow.';
    return false;
  }
  plant.watered = true;
  state.wateredToday += 1;
  state.canLevel = Math.max(0, state.canLevel - 1);
  state.message = 'Watered! Moist soil grows crops overnight.';
  return true;
}

/** Rain waters every planted bed for free. */
export function rainWatersAll(state) {
  let count = 0;
  for (const bed of state.beds) {
    for (const plant of bed.plants) {
      if (plant.crop && plant.alive && !plant.watered) { plant.watered = true; count += 1; }
    }
  }
  return count;
}

/** Wind and sun dry the soil: watered plants lose their moisture early. */
export function drySoil(state) {
  let count = 0;
  for (const bed of state.beds) {
    for (const plant of bed.plants) {
      if (plant.crop && plant.alive && plant.watered) { plant.watered = false; count += 1; }
    }
  }
  return count;
}

/** Frost kills young sprouts that were left dry overnight. */
export function frostKillsSprouts(state) {
  const killed = [];
  for (const bed of state.beds) {
    for (const plant of bed.plants) {
      if (plant.crop && plant.alive && plant.growth < 0.4 && !plant.watered) {
        plant.alive = false;
        plant.crop = null;
        killed.push(plant);
      }
    }
  }
  return killed.length;
}

/** Refill the watering can at the pond at the start of every day. */
export function refillCan(state) {
  state.canLevel = 10;
}

/** One-line weather note for the footer. */
export function weatherNote(weatherKey) {
  return WEATHER[weatherKey].note;
}
