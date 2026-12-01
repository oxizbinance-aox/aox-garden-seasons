// Sunpatch — pests and weather events: aphids and slugs that attack the
// beds, and the daily roll that decides what the garden faces.

import { PESTS } from './config.js';

/** Roll the day's weather from the season's own weather table. */
export function rollWeather(season, random) {
  const table = season.weather;
  return table[Math.floor(random() * table.length)];
}

/** Send a pest swarm onto planted beds. Returns the pests that arrived. */
export function pestSwarm(state, random) {
  const planted = [];
  state.beds.forEach((bed, bi) => {
    bed.plants.forEach((plant, si) => {
      if (plant.crop && plant.alive) planted.push({ bed: bi, slot: si, plant });
    });
  });
  if (planted.length === 0) return [];
  const count = 1 + Math.floor(random() * 2);
  const kinds = Object.keys(PESTS);
  const arrived = [];
  for (let i = 0; i < count; i++) {
    const spot = planted[Math.floor(random() * planted.length)];
    const kind = kinds[Math.floor(random() * kinds.length)];
    const pest = { bed: spot.bed, slot: spot.slot, kind, days: 0 };
    state.pests.push(pest);
    arrived.push(pest);
  }
  state.message = `${arrived.length} pest${arrived.length > 1 ? 's' : ''} in the garden! Walk over and press Space to shoo them.`;
  return arrived;
}

/** A pest left alone eats its plant after two days. */
export function pestDamage(state) {
  const eaten = [];
  for (const pest of state.pests) {
    pest.days += 1;
    if (pest.days >= 2) {
      const plant = state.beds[pest.bed].plants[pest.slot];
      if (plant.crop && plant.alive) {
        plant.alive = false;
        plant.crop = null;
        eaten.push(PESTS[pest.kind].damage);
      }
    }
  }
  state.pests = state.pests.filter((pest) => pest.days < 2);
  return eaten;
}

/** Shoo the pest sitting on a bed. Returns the pest shooed, or null. */
export function shooPest(state, bedIndex) {
  const index = state.pests.findIndex((pest) => pest.bed === bedIndex);
  if (index === -1) return null;
  const [pest] = state.pests.splice(index, 1);
  state.message = `${PESTS[pest.kind].name} shooed away — the bed is safe.`;
  return pest;
}

/** How many pests are on a bed right now. */
export function pestsOnBed(state, bedIndex) {
  return state.pests.filter((pest) => pest.bed === bedIndex);
}
