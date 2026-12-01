// The screenshot scenes behind ?shot=cover|moon|market|end. Each one sets a
// real world state directly — beds with crops at four growth stages, Wren
// holding the watering can, the inventories and the season calendar — so the
// frame is what a real game looks like and the same seed always gives the
// same frame. No scene is composited or borrowed: every pixel is the game.

import { CROPS } from './config.js';
import { SCREEN_DAY_END, SCREEN_MARKET, SCREEN_PLAY, SCREEN_SEASON_END } from './world.js';

/** Plant a crop in bed `i` at growth `g` (0-1), watered or not. */
function setBed(world, i, cropId, growth, watered) {
  const bed = world.state.beds[i];
  bed.crop = cropId;
  bed.growth = growth;
  bed.watered = watered;
  bed.wilted = false;
  bed.sparkle = 0.4;
}

export function stageShot(name, world) {
  const s = world.state;
  world.reset();
  s.screen = SCREEN_PLAY;
  s.wren.x = 560;
  s.wren.y = 390;
  s.wren.facing = 1;
  s.wren.watering = 0.5;

  if (name === 'moon') {
    // Night of the full moon: Moonmelon glows, Wren harvests under the moon.
    s.day = 7;
    s.timeLeft = 22;
    s.coins = 512;
    s.score = 486;
    s.water = 54;
    s.seeds = [4, 3, 2, 1, 1];
    s.basket = { moonmelon: 1, pumpkin: 2 };
    s.totalEarned = 486;
    setBed(world, 0, 'radish', 0.1, true);
    setBed(world, 1, 'carrot', 0.45, true);
    setBed(world, 2, 'sunbean', 0.7, false);
    setBed(world, 3, 'pumpkin', 1, true);
    setBed(world, 4, 'moonmelon', 1, true);
    setBed(world, 5, 'moonmelon', 0.8, true);
    setBed(world, 6, 'carrot', 1, false);
    setBed(world, 7, 'radish', 0.6, true);
    setBed(world, 9, 'pumpkin', 0.55, false);
    setBed(world, 10, 'sunbean', 1, true);
    s.banner = 'FULL MOON — Moonmelon pays x10!';
    s.bannerTime = 99;
    return { screen: SCREEN_PLAY, best: 486 };
  }

  if (name === 'market') {
    // Weekly market day: the market board is the story.
    s.day = 4;
    s.timeLeft = 60;
    s.coins = 298;
    s.score = 262;
    s.water = 88;
    s.seeds = [5, 4, 3, 2, 1];
    s.basket = { radish: 6, carrot: 4, pumpkin: 1 };
    s.totalEarned = 262;
    setBed(world, 0, 'radish', 1, true);
    setBed(world, 1, 'carrot', 0.5, true);
    setBed(world, 2, 'sunbean', 0.75, false);
    setBed(world, 4, 'pumpkin', 0.6, true);
    setBed(world, 5, 'moonmelon', 0.3, true);
    setBed(world, 7, 'carrot', 1, true);
    setBed(world, 8, 'radish', 0.2, false);
    setBed(world, 10, 'pumpkin', 1, false);
    s.screen = SCREEN_MARKET;
    return { screen: SCREEN_MARKET, best: 262 };
  }

  if (name === 'end') {
    // End of the season: the final harvest screen with the final score.
    s.day = 12;
    s.timeLeft = 0;
    s.coins = 1240;
    s.score = 1240;
    s.totalEarned = 1240;
    s.perfectDays = 6;
    s.comboBest = 3;
    s.totalHarvested = { radish: 14, carrot: 9, sunbean: 6, pumpkin: 4, moonmelon: 2 };
    s.screen = SCREEN_SEASON_END;
    world.best = 1480;
    return { screen: SCREEN_SEASON_END, best: 1480 };
  }

  // Cover: mid-day, Day 5 Summer — all four growth stages visible at once,
  // Wren watering the middle bed, Moonmelon sparkling, HUD complete.
  s.day = 5;
  s.timeLeft = 34;
  s.coins = 340;
  s.score = 312;
  s.water = 72;
  s.seeds = [6, 5, 3, 2, 1];
  s.basket = { radish: 3, carrot: 2 };
  s.totalEarned = 312;
  s.selected = 4;
  setBed(world, 0, 'radish', 0.12, true);
  setBed(world, 1, 'carrot', 0.4, true);
  setBed(world, 2, 'sunbean', 0.68, false);
  setBed(world, 3, 'pumpkin', 1, true);
  setBed(world, 4, 'moonmelon', 1, true);
  setBed(world, 5, 'moonmelon', 0.82, true);
  setBed(world, 6, 'carrot', 1, false);
  setBed(world, 7, 'radish', 0.55, true);
  setBed(world, 8, 'sunbean', 0.25, true);
  setBed(world, 9, 'pumpkin', 0.5, false);
  setBed(world, 10, 'carrot', 0.9, true);
  setBed(world, 11, 'radish', 1, true);
  s.snail = { x: 980, y: 612, t: 2 };
  s.banner = 'DAY 5 — SUMMER';
  s.bannerTime = 99;
  return { screen: SCREEN_PLAY, best: 312 };
}
