// Sunpatch — the market economy: buying seeds, selling the harvest,
// and the season bonus that makes planting with the season pay.

import { CROPS, CROP_KEYS, SEASON_BONUS } from './config.js';
import { seasonOfDay } from './seasons.js';

/** What one harvested crop sells for today (season bonus included). */
export function cropValue(cropKey, day) {
  const crop = CROPS[cropKey];
  const bonus = seasonOfDay(day).key === crop.season ? SEASON_BONUS : 1;
  return Math.round(crop.sellPrice * bonus);
}

/** Sell the whole harvest at the market stall. Returns coins earned. */
export function sellHarvest(state) {
  let earned = 0;
  let sold = 0;
  for (const key of CROP_KEYS) {
    const count = state.harvest[key];
    if (count > 0) {
      earned += count * cropValue(key, state.day);
      sold += count;
      state.harvest[key] = 0;
    }
  }
  if (sold === 0) {
    state.message = 'Nothing to sell yet — harvest a ripe crop first.';
    return 0;
  }
  state.coins += earned;
  state.earnedToday += earned;
  state.message = `Sold ${sold} crops at the market for ${earned} coins!`;
  return earned;
}

/** Buy one seed packet. Returns true when the coins covered it. */
export function buySeeds(state, cropKey) {
  const price = CROPS[cropKey].seedPrice;
  if (state.coins < price) {
    state.message = `Not enough coins for ${CROPS[cropKey].name} seeds (${price} coins).`;
    return false;
  }
  state.coins -= price;
  state.seeds[cropKey] += 1;
  state.message = `Bought a ${CROPS[cropKey].name} seed packet for ${price} coins.`;
  return true;
}

/** Total coins the harvest still in the basket is worth right now. */
export function harvestBasketValue(state) {
  let total = 0;
  for (const key of CROP_KEYS) total += state.harvest[key] * cropValue(key, state.day);
  return total;
}
