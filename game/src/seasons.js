// Sunpatch — the season calendar: which season a day belongs to, what the
// season rewards, and how the year turns toward the Harvest Festival.

import { DAYS_PER_SEASON, SEASONS, SEASON_BONUS, TOTAL_DAYS } from './config.js';

/** The season object for a given day number (1-based). */
export function seasonOfDay(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return SEASONS[index];
}

/** Day number inside its season (1..DAYS_PER_SEASON). */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** True once the last day of the year has been played. */
export function yearIsOver(day) {
  return day > TOTAL_DAYS;
}

/** Advance the calendar one day and return the new season and weather. */
export function seasonTurn(state, rollWeather) {
  state.day += 1;
  const season = seasonOfDay(state.day);
  state.weather = rollWeather(season);
  return season;
}

/** Market multiplier for a crop on a given day: 1.5x in its favourite season. */
export function seasonBonusFor(cropKey, day) {
  const cropSeason = seasonOfDay(day);
  return cropSeason.key === cropKeySeason(cropKey) ? SEASON_BONUS : 1;
}

import { CROPS } from './config.js';
function cropKeySeason(cropKey) {
  return CROPS[cropKey].season;
}

/** Human line for the calendar strip: "DAY 6 · SUMMER · DAY 2 OF 4". */
export function calendarLabel(day) {
  const season = seasonOfDay(day);
  return `DAY ${day} · ${season.name.toUpperCase()} · DAY ${dayInSeason(day)} OF ${DAYS_PER_SEASON}`;
}

/** Which season earned the most harvests, for the festival screen. */
export function bestSeasonName(seasonHarvests) {
  let best = 'spring';
  let bestCount = -1;
  for (const key of Object.keys(seasonHarvests)) {
    if (seasonHarvests[key] > bestCount) { bestCount = seasonHarvests[key]; best = key; }
  }
  const season = SEASONS.find((s) => s.key === best);
  return season ? season.name : 'Spring';
}
