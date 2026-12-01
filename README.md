# Sunpatch — A Four-Season Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-garden-seasons/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/oxizbinance-aox/aox-garden-seasons/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Bounty: [Make the best gardening game — make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200)

## The idea

Sunpatch is a small garden that lives through a whole year in sixteen days.
You are Wren, a gardener with a straw hat and a blue watering can. Eight beds
sit in the sun, and every day you decide what to plant, what to water, what
to pick, and what to sell — while the seasons turn under your feet.

The year has four seasons of four days each: Spring, Summer, Autumn, Winter.
Each season rewards different crops and brings its own weather and trouble.
Spring rain waters your beds for free. Summer sun dries the soil fast and
pays double for tomatoes. Autumn wind blows the leaves around and pays
double for pumpkins. Winter frost kills any sprout you left dry overnight.

## How to play

- **Move** — WASD or arrow keys (or click a bed to walk over to it).
- **Act** — Space (or E, or a mouse click on a bed). One key does the smart
  thing, in this order: shoo a pest, harvest a ripe crop, water a thirsty
  plant, plant the selected seed.
- **Pick a seed** — keys 1–4, or click a seed chip in the HUD:
  Radish (ripe in 2 watered days), Lettuce (3), Tomato (5), Pumpkin (7).
- **Market** — B opens the market stall: buy seeds, sell the whole harvest
  basket. In-season crops sell for 1.5×.
- **End the day** — N (or wait for the daylight bar to run out). The day
  ends with a summary: harvested, earned, watered.
- **Restart** — R. **Mute** — M.

## The systems, honestly

- **Growth stages you can see:** every plant shows seed → sprout → leafy →
  flowering → ripe. Only watered plants grow, so water carries the garden
  from one day to the next.
- **Soil and water:** watering fills a plant's moisture until tomorrow. The
  can holds 10 pours and refills at dawn. Rain waters everything for free;
  wind dries the soil out again.
- **Pests:** aphids and slugs wander in most mornings. Left alone for two
  days they eat the plant — the game tells you plainly what happened
  ("Slugs munched the tomatoes!"). Walk over and press Space to shoo them.
- **Seasons and the calendar:** the HUD carries a four-season calendar strip
  with a dot for every day of the year, so you always see where the year
  stands and what the season rewards.
- **Economy:** coins buy seeds, the harvest basket sells at the stall, and
  the season bonus makes planting with the season the smart play.
- **The year ends** after day 16 with the Harvest Festival screen: final
  harvest, final coins, days played, and your best season.

## Screenshots

1. `1-cover.jpg` — a full summer garden: crops at every stage, Wren with
   the watering can, the full HUD.
2. `2-escalation.jpg` — autumn wind, slugs and aphids on the beds.
3. `3-title.jpg` — the title screen with the four seasons and the controls.
4. `4-harvestfest.jpg` — the Harvest Festival end screen with the final
   harvest (58) and final coins (214).

## Play it

Serve `game/` with any static server and open `index.html` in desktop
Chrome — for example `python3 -m http.server` from inside `game/`. The
game is plain canvas and Web Audio, no build step, no network requests.
Add `?shot=cover`, `?shot=pest`, `?shot=title` or `?shot=festival` to the
URL to open one of the staged screenshot states.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page that loads the game.
- `game/src/config.js` — crops, seasons, weather, prices, layout.
- `game/src/seasons.js` — the season calendar and its turns.
- `game/src/crops.js` — planting, growth stages, harvesting.
- `game/src/soil.js` — watering, rain, wind, frost.
- `game/src/pests.js` — pest swarms and the damage they do.
- `game/src/economy.js` — buying seeds and selling the harvest.
- `game/src/input.js` — keyboard and mouse.
- `game/src/gardener.js` — Wren, her walk, and her watering can.
- `game/src/particles.js` — droplets, sparkles, drifting leaves.
- `game/src/audio.js` — small synthesised sounds, no audio files.
- `game/src/shots.js` — the deterministic staged states for screenshots.
- `game/src/render.js` — everything drawn on screen.
- `game/src/main.js` — state, the loop, the day that ends cleanly.

## License

MIT — see [LICENSE](LICENSE).
