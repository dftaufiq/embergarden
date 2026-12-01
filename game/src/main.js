// The browser loop: fixed-step simulation, input routing, screens and the
// ?shot= scenes the screenshots are taken from. No network, no storage
// beyond the best-season total.

import { BEST_KEY, STEP } from './config.js';
import { ACTION_CONFIRM, ACTION_HARVEST, ACTION_MUTE, ACTION_PAUSE, ACTION_PLANT, ACTION_RESTART, ACTION_WATER, createInput } from './input.js';
import { SCREEN_DAY_END, SCREEN_MARKET, SCREEN_PLAY, SCREEN_SEASON_END, SCREEN_TITLE, createWorld } from './world.js';
import { render } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.width = 1280;
  canvas.height = 720;
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1);
const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();
world.best = Number(localStorage.getItem(BEST_KEY) || 0);

let shot = null;
if (params.get('shot')) {
  shot = stageShot(params.get('shot'), world);
  document.title = 'EMBERGARDEN — screenshot';
}

function saveBest() {
  if (world.state.score > world.best) {
    world.best = world.state.score;
    localStorage.setItem(BEST_KEY, String(world.best));
  }
}

function announce() {
  const s = world.state;
  status.textContent = `Day ${s.day}, ${world.season().name}, ${s.coins} coins, score ${s.score}, water ${Math.round(s.water)}.`;
}

let acc = 0;
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!shot) {
    const actions = input.takeActions();
    const seedKey = input.takeSeedKey();
    const pointer = input.takePointer();
    const state = world.state;

    if (seedKey >= 0) world.selectSeed(seedKey);
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_PAUSE && state.screen === SCREEN_PLAY) state.paused = !state.paused;
    if (actions & ACTION_RESTART && (state.screen === SCREEN_SEASON_END || state.screen === SCREEN_PLAY)) {
      world.restart();
      audio.bell();
    }

    if (state.screen === SCREEN_TITLE) {
      if (actions & ACTION_CONFIRM || pointer) { world.start(); audio.bell(); }
    } else if (state.screen === SCREEN_DAY_END || state.screen === SCREEN_MARKET) {
      if (actions & ACTION_CONFIRM || pointer) { world.dismissOverlay(); audio.bell(); }
    } else if (state.screen === SCREEN_SEASON_END) {
      saveBest();
      if (actions & ACTION_RESTART || (actions & ACTION_CONFIRM)) world.restart();
    } else if (state.screen === SCREEN_PLAY && !state.paused) {
      const dir = input.direction();
      if (actions & ACTION_PLANT) {
        if (world.plant()) audio.plant(); else audio.error();
      }
      if (actions & ACTION_WATER) {
        if (world.water()) audio.water(); else audio.error();
      }
      if (actions & ACTION_HARVEST) {
        const value = world.harvest();
        if (value > 0) audio.harvest(); else audio.error();
      }
      if (pointer) {
        // Click a bed to walk Wren to it, then plant / water / harvest there.
        const i = world.bedAt(pointer.x, pointer.y);
        if (i >= 0) {
          const c = world.bedCentre(i);
          state.wren.x = c.x;
          state.wren.y = c.y;
        }
      }
      acc += dt;
      while (acc >= STEP) {
        const events = world.step(STEP, dir, false);
        acc -= STEP;
        if (events) {
          audio.bell();
          if (world.state.screen === SCREEN_SEASON_END) saveBest();
          announce();
        }
      }
    }
  }
  render(ctx, world);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
