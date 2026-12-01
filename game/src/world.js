// The garden simulation: beds, crops, water and soil that carry between days,
// seasons, market prices, pests, frost and the day bell. Pure logic, no DOM:
// the headless simulation and the browser loop both drive this one file.

import { BEDS, COMBO, CROPS, DAY_SECONDS, DAYS_PER_SEASON, FROST_DAYS, FULL_MOON_DAYS, MARKET, SEASONS, TOTAL_DAYS, WATER, WREN } from './config.js';
import { createRandom } from './random.js';

export const EVENT_DAY_END = 1;
export const EVENT_SEASON_END = 2;
export const EVENT_FROST = 4;
export const EVENT_MOON = 8;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_DAY_END = 'dayend';
export const SCREEN_MARKET = 'market';
export const SCREEN_SEASON_END = 'seasonend';

/** Season (0-3) of a 1-based day. */
export function seasonOf(day) {
  return Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON));
}

/** Is this a full-moon night? Moonmelon pays x10 then. */
export function isFullMoon(day) {
  return FULL_MOON_DAYS.includes(day);
}

/** Is tonight a frost night? Dry crops wilt. */
export function isFrostNight(day) {
  return FROST_DAYS.includes(day);
}

/** Market price of a crop on a given day, drifting around its base price. */
export function marketPrice(crop, day, rngValue) {
  const drift = 1 + (rngValue - 0.5) * 2 * MARKET.drift;
  return Math.max(1, Math.round(crop.price * drift));
}

function emptyBed() {
  return { crop: null, growth: 0, watered: false, wilted: false, sparkle: 0 };
}

export function createWorld(seed) {
  const rng = createRandom(seed || 1);
  const state = freshState();

  function freshState() {
    return {
      seed: seed || 1,
      screen: SCREEN_TITLE,
      day: 1,
      timeLeft: DAY_SECONDS,
      coins: 40,
      score: 0,
      water: WATER.start,
      selected: 0,
      seeds: [8, 6, 4, 3, 1],
      basket: {},
      harvestedToday: {},
      harvestCount: 0,
      combo: 0,
      comboBest: 0,
      perfectDays: 0,
      wiltedToday: 0,
      wren: { x: 620, y: 380, facing: 1, watering: 0 },
      beds: Array.from({ length: BEDS.cols * BEDS.rows }, () => emptyBed()),
      prices: {},
      rainToday: false,
      snail: null,
      crow: null,
      banner: '',
      bannerTime: 0,
      dayLog: [],
      totalHarvested: {},
      totalEarned: 0,
      paused: false,
    };
  }

  function rollPrices() {
    for (const crop of CROPS) state.prices[crop.id] = marketPrice(crop, state.day, rng());
    state.rainToday = rng() < 0.3;
    if (state.rainToday) state.water = Math.min(WATER.max, state.water + WATER.rainRefill);
  }

  function bedAt(x, y) {
    for (let i = 0; i < state.beds.length; i += 1) {
      const col = i % BEDS.cols;
      const row = Math.floor(i / BEDS.cols);
      const bx = BEDS.x + col * (BEDS.w + BEDS.gapX);
      const by = BEDS.y + row * (BEDS.h + BEDS.gapY);
      if (x >= bx && x <= bx + BEDS.w && y >= by && y <= by + BEDS.h) return i;
    }
    return -1;
  }

  function bedUnderWren() {
    return bedAt(state.wren.x, state.wren.y + 30);
  }

  function bedCentre(i) {
    const col = i % BEDS.cols;
    const row = Math.floor(i / BEDS.cols);
    return {
      x: BEDS.x + col * (BEDS.w + BEDS.gapX) + BEDS.w / 2,
      y: BEDS.y + row * (BEDS.h + BEDS.gapY) + BEDS.h / 2,
    };
  }

  /** Growth stage 0-3 of a bed: sprout, young, flowering, ripe. */
  function stageOf(bed) {
    if (!bed.crop) return -1;
    if (bed.wilted) return -1;
    return Math.min(3, Math.floor(bed.growth * 4));
  }

  function plant() {
    const i = bedUnderWren();
    if (i < 0) return false;
    const bed = state.beds[i];
    if (bed.crop) return false;
    const crop = CROPS[state.selected];
    if (state.seeds[state.selected] <= 0) return false;
    state.seeds[state.selected] -= 1;
    bed.crop = crop.id;
    bed.growth = 0;
    bed.watered = false;
    bed.wilted = false;
    return true;
  }

  function water() {
    const i = bedUnderWren();
    if (i < 0) return false;
    const bed = state.beds[i];
    if (!bed.crop || bed.watered || state.water < WATER.perBed) return false;
    state.water -= WATER.perBed;
    bed.watered = true;
    state.wren.watering = 0.35;
    return true;
  }

  function harvest() {
    const i = bedUnderWren();
    if (i < 0) return 0;
    const bed = state.beds[i];
    if (!bed.crop || stageOf(bed) < 3) return 0;
    const crop = CROPS.find((c) => c.id === bed.crop);
    let value = state.prices[crop.id] || crop.price;
    if (isFullMoon(state.day) && crop.id === 'moonmelon') value *= 10;
    state.combo += 1;
    state.comboBest = Math.max(state.comboBest, state.combo);
    const mult = Math.min(COMBO.max, 1 + Math.floor(state.combo / COMBO.step));
    value *= mult;
    state.coins += value;
    state.score += value;
    state.totalEarned += value;
    state.basket[crop.id] = (state.basket[crop.id] || 0) + 1;
    state.harvestedToday[crop.id] = (state.harvestedToday[crop.id] || 0) + 1;
    state.totalHarvested[crop.id] = (state.totalHarvested[crop.id] || 0) + 1;
    state.harvestCount += 1;
    state.beds[i] = emptyBed();
    if (crop.id === 'moonmelon' && isFullMoon(state.day)) state.banner = 'MOONMELON RIPE! x10';
    else if (mult > 1) state.banner = `COMBO x${mult}!`;
    state.bannerTime = 1.6;
    return value;
  }

  function spawnPests() {
    if (!state.snail && rng() < 0.004) {
      const c = bedCentre(Math.floor(rng() * state.beds.length));
      state.snail = { x: c.x, y: c.y, t: 0 };
    }
    if (!state.crow && state.day >= 3 && rng() < 0.002) {
      state.crow = { x: 1200, y: 140, t: 0 };
    }
  }

  function endDay() {
    const events = EVENT_DAY_END;
    let wilted = 0;
    const frost = isFrostNight(state.day);
    for (const bed of state.beds) {
      if (!bed.crop) continue;
      if (frost && !bed.watered) { bed.wilted = true; wilted += 1; state.combo = 0; continue; }
      // Growth carries between days: watered soil grows a full day, dry soil a third.
      bed.growth += (bed.watered ? 1 : 0.35) / CROPS.find((c) => c.id === bed.crop).days;
      bed.growth = Math.min(1, bed.growth);
      bed.watered = false;
    }
    state.wiltedToday = wilted;
    if (wilted === 0 && state.harvestCount > 0) state.perfectDays += 1;
    if (wilted === 0 && state.harvestCount > 0) { state.score += 25; state.coins += 25; }
    state.dayLog.push({
      day: state.day, season: SEASONS[seasonOf(state.day)].name,
      harvested: { ...state.harvestedToday }, wilted, coins: state.coins,
    });
    state.harvestedToday = {};
    state.harvestCount = 0;
    state.basket = {};
    state.snail = null;
    state.crow = null;
    if (state.day >= TOTAL_DAYS) {
      state.screen = SCREEN_SEASON_END;
      return events | EVENT_SEASON_END;
    }
    state.day += 1;
    state.timeLeft = DAY_SECONDS;
    state.water = Math.min(WATER.max, state.water + 25);
    rollPrices();
    // Weekly market every third day: sell the week's harvest at a bonus.
    state.screen = state.day % 3 === 1 && state.day > 1 ? SCREEN_MARKET : SCREEN_DAY_END;
    return events | (frost ? EVENT_FROST : 0);
  }

  const world = {
    state,
    reset() {
      const fresh = freshState();
      for (const key of Object.keys(fresh)) state[key] = fresh[key];
      rollPrices();
    },
    start() {
      world.reset();
      state.screen = SCREEN_PLAY;
      state.banner = 'Plant by the moon, water by the bell.';
      state.bannerTime = 2.5;
    },
    season() { return SEASONS[seasonOf(state.day)]; },
    seasonOf,
    isFullMoon: () => isFullMoon(state.day),
    isFrostNight: () => isFrostNight(state.day),
    stageOf,
    bedAt,
    bedCentre,
    bedUnderWren,
    plant,
    water,
    harvest,
    selectSeed(i) { if (i >= 0 && i < CROPS.length) state.selected = i; },
    buySeed(i) {
      const crop = CROPS[i];
      if (state.coins < crop.seedPrice) return false;
      state.coins -= crop.seedPrice;
      state.seeds[i] += 1;
      return true;
    },
    dismissOverlay() {
      if (state.screen === SCREEN_DAY_END || state.screen === SCREEN_MARKET) {
        state.screen = SCREEN_PLAY;
        if (isFullMoon(state.day)) state.banner = 'FULL MOON TONIGHT — Moonmelon pays x10!';
        else if (isFrostNight(state.day)) state.banner = 'FROST TONIGHT — water every bed!';
        else state.banner = '';
        state.bannerTime = 2.2;
      }
    },
    restart() { world.start(); },

    /** Advance the simulation by dt seconds with steering {x,y}. Returns event flags. */
    step(dt, dir, isShot) {
      if (state.screen !== SCREEN_PLAY || state.paused) return 0;
      let events = 0;
      state.timeLeft -= dt;
      if (state.bannerTime > 0) state.bannerTime -= dt;
      if (state.wren.watering > 0) state.wren.watering -= dt;
      // Wren walks the garden paths between the beds.
      const nx = state.wren.x + dir.x * WREN.speed * dt;
      const ny = state.wren.y + dir.y * WREN.speed * dt;
      state.wren.x = Math.max(BEDS.x - 20, Math.min(BEDS.x + BEDS.cols * BEDS.w + 40, nx));
      state.wren.y = Math.max(BEDS.y - 10, Math.min(BEDS.y + BEDS.rows * BEDS.h + 60, ny));
      if (dir.x !== 0) state.wren.facing = dir.x;
      // Growth creeps forward while the day runs; a watered bed grows faster.
      for (const bed of state.beds) {
        if (!bed.crop || bed.wilted) continue;
        const crop = CROPS.find((c) => c.id === bed.crop);
        bed.growth = Math.min(1, bed.growth + dt * (bed.watered ? 1.4 : 0.5) / (crop.days * DAY_SECONDS));
        if (stageOf(bed) === 3) bed.sparkle = (bed.sparkle || 0) + dt;
      }
      // Snail: step on it to squash it before it eats a sprout.
      if (state.snail) {
        state.snail.t += dt;
        if (Math.abs(state.wren.x - state.snail.x) < 40 && Math.abs(state.wren.y - state.snail.y) < 40) {
          state.snail = null;
          state.score += 5;
          state.coins += 5;
        } else if (state.snail.t > 20) state.snail = null;
      }
      // Crow: drifts across the sky; a ripe crop left unharvested may vanish.
      if (state.crow) {
        state.crow.t += dt;
        state.crow.x -= 60 * dt;
        if (state.crow.t > 6) {
          const ripe = state.beds.map((b, i) => (b.crop && stageOf(b) === 3 ? i : -1)).filter((i) => i >= 0);
          if (ripe.length > 0) state.beds[ripe[Math.floor(rng() * ripe.length)]] = emptyBed();
          state.crow = null;
          state.banner = 'A crow stole a ripe crop!';
          state.bannerTime = 2;
        }
      }
      if (!isShot) spawnPests();
      if (state.timeLeft <= 0) events |= endDay();
      return events;
    },
  };
  rollPrices();
  return world;
}
