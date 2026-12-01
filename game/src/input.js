// Keyboard and pointer input. Held keys steer Wren; one-shot presses (plant,
// water, harvest, confirm, pause, mute) are queued as bit flags and taken once
// by the loop, so a press between two frames is never lost or counted twice.

export const ACTION_PLANT = 1;
export const ACTION_WATER = 2;
export const ACTION_HARVEST = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;
export const ACTION_RESTART = 64;

const UP = new Set(['ArrowUp', 'KeyW']);
const DOWN = new Set(['ArrowDown', 'KeyS']);
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const PLANT = new Set(['Space']);
const WATER = new Set(['KeyE']);
const HARVEST = new Set(['KeyF']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const MUTE = new Set(['KeyM']);
const RESTART = new Set(['KeyR']);
const SEEDS = new Set(['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5']);

export function createInput(target) {
  let up = false;
  let down = false;
  let left = false;
  let right = false;
  let actions = 0;
  let seedKey = -1;
  let pointer = null;

  window.addEventListener('keydown', (event) => {
    if (UP.has(event.code)) up = true;
    else if (DOWN.has(event.code)) down = true;
    else if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (PLANT.has(event.code)) { if (!event.repeat) actions |= ACTION_PLANT; }
    else if (WATER.has(event.code)) { if (!event.repeat) actions |= ACTION_WATER; }
    else if (HARVEST.has(event.code)) { if (!event.repeat) actions |= ACTION_HARVEST; }
    else if (CONFIRM.has(event.code)) { if (!event.repeat) actions |= ACTION_CONFIRM; }
    else if (PAUSE.has(event.code)) { if (!event.repeat) actions |= ACTION_PAUSE; }
    else if (MUTE.has(event.code)) { if (!event.repeat) actions |= ACTION_MUTE; }
    else if (RESTART.has(event.code)) { if (!event.repeat) actions |= ACTION_RESTART; }
    else if (SEEDS.has(event.code)) seedKey = Number(event.code.slice(-1)) - 1;
    else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (UP.has(event.code)) up = false;
    else if (DOWN.has(event.code)) down = false;
    else if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    up = false; down = false; left = false; right = false;
  });
  target.addEventListener('pointerdown', (event) => {
    const rect = target.getBoundingClientRect();
    pointer = { x: (event.clientX - rect.left) * (1280 / rect.width), y: (event.clientY - rect.top) * (720 / rect.height) };
    actions |= ACTION_CONFIRM;
  });

  return {
    /** Steering direction as {x, y}, each -1, 0 or 1. */
    direction() {
      return { x: (right ? 1 : 0) - (left ? 1 : 0), y: (down ? 1 : 0) - (up ? 1 : 0) };
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Index of a seed key pressed since the last call, or -1. */
    takeSeedKey() {
      const taken = seedKey;
      seedKey = -1;
      return taken;
    },
    /** Last pointer-down position in logical coordinates, or null. */
    takePointer() {
      const taken = pointer;
      pointer = null;
      return taken;
    },
  };
}
