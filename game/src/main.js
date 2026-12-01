// Sunpatch — the game itself: state, the loop, the day that ends cleanly,
// and every key and click. One year is 16 days (4 seasons x 4 days); the
// Harvest Festival closes the year with the final numbers.

import { CANVAS_W, CANVAS_H, CROP_KEYS, CROPS, DAY_SECONDS, DAYS_PER_SEASON, START_COINS, START_SEEDS, TOTAL_DAYS } from './config.js';
import { seasonOfDay, seasonTurn } from './seasons.js';
import { emptyPlant, plantCrop, growCrops, harvestCrop, isRipe } from './crops.js';
import { waterSoil, rainWatersAll, drySoil, frostKillsSprouts, refillCan } from './soil.js';
import { rollWeather, pestSwarm, pestDamage, shooPest } from './pests.js';
import { sellHarvest, buySeeds } from './economy.js';
import { createInput, attachInput, wasPressed, endFrame } from './input.js';
import { createGardener, moveGardener, tipWateringCan, nearestBed } from './gardener.js';
import { createParticles, burstWater, burstHarvest, spawnLeaf, updateParticles } from './particles.js';
import { toggleMute, soundPlant, soundWater, soundHarvest, soundCoin, soundPest, soundFestival, soundError } from './audio.js';
import { layoutBeds, renderGame } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput();
attachInput(input, canvas);

function freshBeds() {
  const beds = layoutBeds();
  for (const bed of beds) bed.plants = [emptyPlant(), emptyPlant(), emptyPlant(), emptyPlant()];
  return beds;
}

function newGame() {
  const state = {
    screen: 'title',
    day: 1,
    seasonKey: 'spring',
    weather: 'sun',
    coins: START_COINS,
    harvestTotal: 0,
    harvestedToday: 0,
    earnedToday: 0,
    wateredToday: 0,
    seeds: { ...START_SEEDS },
    harvest: { radish: 0, lettuce: 0, tomato: 0, pumpkin: 0 },
    selectedSeed: 'radish',
    canLevel: 10,
    beds: freshBeds(),
    pests: [],
    message: 'Welcome to Sunpatch! Press ENTER to start your first spring.',
    messageTimer: 8,
    gardener: createGardener(),
    particles: createParticles(),
    dayTimer: DAY_SECONDS,
    dayLength: DAY_SECONDS,
    seasonHarvests: { spring: 0, summer: 0, autumn: 0, winter: 0 },
    bestHarvest: 0,
    leafTimer: 2,
    windTimer: 12,
  };
  return state;
}

let state = newGame();

/** Start day 1: spring rain or sun, a fresh can, pests may visit. */
function startDay() {
  state.harvestedToday = 0;
  state.earnedToday = 0;
  state.wateredToday = 0;
  state.dayTimer = state.dayLength;
  refillCan(state);
  state.seasonKey = seasonOfDay(state.day).key;
  if (state.weather === 'rain') {
    const count = rainWatersAll(state);
    state.message = `Rain! ${count} plants watered for free.`;
  } else if (state.weather === 'frost') {
    const killed = frostKillsSprouts(state);
    if (killed > 0) state.message = `Frost killed ${killed} dry sprout${killed > 1 ? 's' : ''} overnight.`;
  }
  if (Math.random() < 0.55) {
    pestSwarm(state, Math.random);
    soundPest();
  }
  state.messageTimer = 6;
}

/** End the day: crops grow, pests eat, the year turns or the festival opens. */
function endDay() {
  growCrops(state);
  const eaten = pestDamage(state);
  if (eaten.length > 0) state.message = eaten[0];
  if (state.day >= TOTAL_DAYS) {
    state.screen = 'festival';
    state.bestHarvest = Math.max(state.bestHarvest, state.harvestTotal);
    soundFestival();
    return;
  }
  seasonTurn(state, (season) => rollWeather(season, Math.random));
  state.screen = 'dayend';
}

/** The context action on a bed: harvest, shoo, water, or plant — in that order. */
function actOnBed(bedIndex) {
  const bed = state.beds[bedIndex];
  // 1. Shoo a pest on this bed first.
  const pest = shooPest(state, bedIndex);
  if (pest) { soundPlant(); return; }
  // 2. Harvest any ripe plant in the bed.
  for (let i = 0; i < bed.plants.length; i++) {
    if (isRipe(bed.plants[i])) {
      const plant = bed.plants[i];
      if (harvestCrop(state, bedIndex, i)) {
        burstHarvest(state.particles, bed.cx, bed.cy);
        soundHarvest();
        return;
      }
    }
  }
  // 3. Water the thirstiest plant in the bed.
  for (let i = 0; i < bed.plants.length; i++) {
    const plant = bed.plants[i];
    if (plant.crop && plant.alive && !plant.watered) {
      if (state.canLevel <= 0) {
        state.message = 'The can is empty — it refills at dawn. End the day (N).';
        soundError();
        return;
      }
      if (waterSoil(state, bedIndex, i)) {
        tipWateringCan(state.gardener);
        burstWater(state.particles, bed.cx, bed.cy);
        soundWater();
        return;
      }
    }
  }
  // 4. Plant the selected seed in the first empty slot.
  for (let i = 0; i < bed.plants.length; i++) {
    if (!bed.plants[i].crop) {
      if (plantCrop(state, bedIndex, i)) soundPlant();
      else soundError();
      return;
    }
  }
  state.message = 'This bed is full — harvest something ripe first.';
}

function clickBedAt(x, y) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (x >= bed.x && x <= bed.x + bed.w && y >= bed.y && y <= bed.y + bed.h) return i;
  }
  return -1;
}

function handleKeys() {
  if (wasPressed(input, 'm')) { toggleMute(); state.message = 'Sound toggled.'; }
  if (wasPressed(input, 'r')) { state = newGame(); return; }
  if (state.screen === 'title') {
    if (wasPressed(input, 'enter') || wasPressed(input, ' ')) {
      state.screen = 'play';
      startDay();
    }
    return;
  }
  if (state.screen === 'dayend') {
    if (wasPressed(input, 'enter') || wasPressed(input, ' ')) {
      state.screen = 'play';
      startDay();
    }
    return;
  }
  if (state.screen === 'festival') return;
  if (state.screen === 'shop') {
    if (wasPressed(input, 'b') || wasPressed(input, 'escape')) state.screen = 'play';
    CROP_KEYS.forEach((key, i) => {
      if (wasPressed(input, String(i + 1))) { if (buySeeds(state, key)) soundCoin(); else soundError(); }
    });
    if (wasPressed(input, 's')) { if (sellHarvest(state)) soundCoin(); else soundError(); }
    return;
  }
  // Playing.
  CROP_KEYS.forEach((key, i) => {
    if (wasPressed(input, String(i + 1))) {
      state.selectedSeed = key;
      state.message = `${CROPS[key].name} seeds selected — ripe in ${CROPS[key].daysToRipe} watered days.`;
    }
  });
  if (wasPressed(input, 'b')) state.screen = 'shop';
  if (wasPressed(input, 'n')) endDay();
  if (wasPressed(input, ' ') || wasPressed(input, 'e')) actOnBed(nearestBed(state.gardener, state.beds));
  if (input.mouse.clicked) {
    const bedIndex = clickBedAt(input.mouse.clickX, input.mouse.clickY);
    if (bedIndex >= 0) {
      state.gardener.x = state.beds[bedIndex].cx;
      state.gardener.y = state.beds[bedIndex].cy + 130;
      actOnBed(bedIndex);
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleKeys();
  if (state.screen === 'play') {
    moveGardener(state.gardener, input, dt);
    state.dayTimer -= dt;
    if (state.dayTimer <= 0) endDay();
    state.leafTimer -= dt;
    if (state.leafTimer <= 0) {
      spawnLeaf(state.particles, CANVAS_W);
      state.leafTimer = 3 + Math.random() * 3;
    }
    if (state.weather === 'wind') {
      state.windTimer -= dt;
      if (state.windTimer <= 0) {
        drySoil(state);
        state.message = 'The wind dried the soil — water again to keep crops growing.';
        state.windTimer = 12;
      }
    }
  }
  if (state.messageTimer > 0) state.messageTimer -= dt;
  updateParticles(state.particles, dt);
  const highlight = state.screen === 'play' ? nearestBed(state.gardener, state.beds) : -1;
  renderGame(ctx, state, highlight);
  endFrame(input);
  requestAnimationFrame(frame);
}

// Deterministic staging for screenshots: ?shot=title|cover|pest|festival
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(state, shot);
if (state.screen === 'play' && state.day === 1 && !shot) {
  state.weather = rollWeather(seasonOfDay(1), Math.random);
}
requestAnimationFrame(frame);
