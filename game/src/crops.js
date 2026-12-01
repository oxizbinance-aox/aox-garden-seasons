// Sunpatch — crops: planting, growing through visible stages, harvesting.
// A plant is { crop, growth, watered, alive }: growth 0..1, and its stage is
// growth mapped onto the five visible stages (seed, sprout, leafy, flowering,
// ripe). Only watered plants grow; a ripe plant is ready to pick.

import { CROPS, STAGE_COUNT } from './config.js';

/** An empty planting slot. */
export function emptyPlant() {
  return { crop: null, growth: 0, watered: false, alive: true };
}

/** The visible stage (0..4) of a plant from its growth. */
export function stageOf(plant) {
  if (!plant.crop) return -1;
  return Math.min(STAGE_COUNT - 1, Math.floor(plant.growth * STAGE_COUNT));
}

/** True when the plant is fully grown and ready to harvest. */
export function isRipe(plant) {
  return plant.crop !== null && plant.growth >= 1;
}

/** Plant a seed in an empty slot. Returns true when a seed was spent. */
export function plantCrop(state, bedIndex, slotIndex) {
  const bed = state.beds[bedIndex];
  const slot = bed.plants[slotIndex];
  const key = state.selectedSeed;
  if (slot.crop !== null) return false;
  if (state.seeds[key] <= 0) {
    state.message = `No ${CROPS[key].name} seeds left — buy more at the market (B).`;
    return false;
  }
  state.seeds[key] -= 1;
  bed.plants[slotIndex] = { crop: key, growth: 0, watered: false, alive: true };
  state.message = `${CROPS[key].name} planted — water it so it grows.`;
  return true;
}

/** Grow every watered plant one day. Dry plants stall; the soil dries out. */
export function growCrops(state) {
  for (const bed of state.beds) {
    for (const plant of bed.plants) {
      if (!plant.crop || !plant.alive) continue;
      if (plant.watered) {
        plant.growth = Math.min(1, plant.growth + 1 / CROPS[plant.crop].daysToRipe);
      }
      plant.watered = false;
    }
  }
}

/** Pick a ripe plant: it becomes a harvest in the inventory. */
export function harvestCrop(state, bedIndex, slotIndex) {
  const bed = state.beds[bedIndex];
  const plant = bed.plants[slotIndex];
  if (!isRipe(plant)) return false;
  const key = plant.crop;
  state.harvest[key] += 1;
  state.harvestTotal += 1;
  state.harvestedToday += 1;
  state.seasonHarvests[state.seasonKey] = (state.seasonHarvests[state.seasonKey] || 0) + 1;
  bed.plants[slotIndex] = emptyPlant();
  state.message = `${CROPS[key].name} harvested! Sell it at the market (B).`;
  return true;
}

/** Count plants at each stage, for the HUD and the festival. */
export function countStages(state) {
  const counts = [0, 0, 0, 0, 0];
  for (const bed of state.beds) {
    for (const plant of bed.plants) {
      const stage = stageOf(plant);
      if (stage >= 0) counts[stage] += 1;
    }
  }
  return counts;
}
