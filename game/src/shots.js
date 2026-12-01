// Sunpatch — screenshot staging: deterministic states for the four shots
// the judge sees. Each shot is a real render of the game's own code, set
// from a URL query (?shot=title | cover | pest | festival). No randomness
// here: the same shot always shows the same garden.

import { emptyPlant } from './crops.js';

/** Fill one bed's four slots from a list of [crop, growth] pairs. */
function fillBed(bed, slots) {
  bed.plants = slots.map(([crop, growth]) =>
    (crop ? { crop, growth, watered: true, alive: true } : emptyPlant()));
}

/** The cover: the densest, brightest garden — crops at every stage, the
// gardener mid-garden with the can, full HUD, summer sun. */
export function stageCover(state) {
  state.screen = 'play';
  state.day = 6;
  state.seasonKey = 'summer';
  state.weather = 'sun';
  state.coins = 148;
  state.harvestTotal = 23;
  state.seeds = { radish: 5, lettuce: 4, tomato: 3, pumpkin: 2 };
  state.harvest = { radish: 6, lettuce: 5, tomato: 4, pumpkin: 2 };
  state.selectedSeed = 'tomato';
  state.canLevel = 8;
  state.dayTimer = 32;
  state.message = 'Summer sun — tomatoes pay double this season!';
  fillBed(state.beds[0], [['radish', 0.1], ['radish', 0.45], ['lettuce', 0.7], ['lettuce', 1]]);
  fillBed(state.beds[1], [['tomato', 0.25], ['tomato', 0.55], ['tomato', 0.85], ['tomato', 1]]);
  fillBed(state.beds[2], [['pumpkin', 0.15], ['pumpkin', 0.4], ['pumpkin', 0.65], ['pumpkin', 0.9]]);
  fillBed(state.beds[3], [['lettuce', 0.2], ['radish', 1], ['tomato', 0.4], ['lettuce', 0.8]]);
  fillBed(state.beds[4], [['radish', 0.6], ['lettuce', 1], ['pumpkin', 0.3], ['tomato', 1]]);
  fillBed(state.beds[5], [['tomato', 0.7], ['pumpkin', 1], ['radish', 0.35], ['lettuce', 0.55]]);
  fillBed(state.beds[6], [['lettuce', 0.3], ['tomato', 0.95], ['pumpkin', 0.5], ['radish', 1]]);
  fillBed(state.beds[7], [['pumpkin', 0.75], ['lettuce', 0.65], ['tomato', 0.2], ['radish', 0.5]]);
  state.gardener.x = 640;
  state.gardener.y = 430;
  state.gardener.watering = 0.45;
  state.pests = [];
}

/** Escalation: a pest swarm on the beds in autumn wind, ripe crops waiting. */
export function stagePest(state) {
  stageCover(state);
  state.day = 10;
  state.seasonKey = 'autumn';
  state.weather = 'wind';
  state.coins = 96;
  state.harvestTotal = 31;
  state.message = 'Slugs munched the tomatoes! Shoo them before they eat more.';
  state.pests = [
    { bed: 1, slot: 2, kind: 'slug', days: 0 },
    { bed: 1, slot: 3, kind: 'aphid', days: 1 },
    { bed: 4, slot: 1, kind: 'aphid', days: 0 },
    { bed: 6, slot: 0, kind: 'slug', days: 0 },
  ];
  state.gardener.x = 470;
  state.gardener.y = 300;
}

/** The title screen: name, how to play, controls, best harvest. */
export function stageTitle(state) {
  state.screen = 'title';
  state.bestHarvest = 47;
  state.day = 1;
  state.seasonKey = 'spring';
  state.weather = 'sun';
}

/** The end: the Harvest Festival screen with the final numbers big. */
export function stageFestival(state) {
  state.screen = 'festival';
  state.day = 16;
  state.seasonKey = 'winter';
  state.harvestTotal = 58;
  state.coins = 214;
  state.seasonHarvests = { spring: 12, summer: 19, autumn: 18, winter: 9 };
  state.earnedToday = 46;
  state.harvestedToday = 9;
}

/** Apply a named shot to the state; unknown names leave the game alone. */
export function applyShot(state, shot) {
  if (shot === 'cover') stageCover(state);
  else if (shot === 'pest') stagePest(state);
  else if (shot === 'title') stageTitle(state);
  else if (shot === 'festival') stageFestival(state);
}
