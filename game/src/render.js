// All canvas drawing: the garden, Wren, the crops at four growth stages and
// the dense HUD — top bar, seed inventory, season calendar, market board,
// water tank and the key bar. One frame must tell the whole game.

import { BEDS, CROPS, DAY_SECONDS, DAYS_PER_SEASON, FONT, PALETTE, SEASONS, TOTAL_DAYS, WATER } from './config.js';
import { SCREEN_DAY_END, SCREEN_MARKET, SCREEN_PLAY, SCREEN_SEASON_END, SCREEN_TITLE, isFullMoon, isFrostNight, seasonOf } from './world.js';

export { SCREEN_DAY_END, SCREEN_MARKET, SCREEN_PLAY, SCREEN_SEASON_END, SCREEN_TITLE };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || PALETTE.panel;
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function text(ctx, str, x, y, size, colour, weight, align) {
  ctx.fillStyle = colour || PALETTE.text;
  ctx.font = `${weight || 700} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function cropOf(bed) {
  return CROPS.find((c) => c.id === bed.crop);
}

/** Draw one crop at growth stage 0-3, centred at (x, y) with the given scale. */
export function drawCrop(ctx, crop, stage, x, y, s, sparkle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (stage >= 0) {
    // Sprout: two small leaves.
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-7, -4, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(7, -4, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 1) {
    // Young plant: stem and leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -14, 0, -26); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-11, -16, 10, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -16, 10, 5, 0.6, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 2) {
    // Flowering bush.
    ctx.fillStyle = crop.leaf;
    for (const [lx, ly, r] of [[-12, -8, 9], [12, -8, 9], [0, -18, 10], [-6, -26, 8], [8, -24, 8]]) {
      ctx.beginPath(); ctx.arc(lx, ly, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fff8d0';
    for (const [fx, fy] of [[-8, -20], [8, -14], [0, -28]]) {
      ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage >= 3) {
    // Ripe: the fruit itself, big and unmistakable, with a glow.
    ctx.shadowColor = crop.colour;
    ctx.shadowBlur = 14;
    ctx.fillStyle = crop.colour;
    if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.ellipse(0, -12, 22, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85a1a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.quadraticCurveTo(2, -34, 6, -34); ctx.stroke();
    } else if (crop.id === 'carrot') {
      ctx.beginPath(); ctx.moveTo(-9, -14); ctx.lineTo(9, -14); ctx.lineTo(0, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath(); ctx.ellipse(-6, -20, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, -20, 8, 4, 0.5, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'moonmelon') {
      ctx.beginPath(); ctx.arc(0, -12, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#eaf3ff';
      ctx.beginPath(); ctx.arc(-5, -17, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(6, -8, 3, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, -12, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(-4, -17, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    if (sparkle) {
      ctx.fillStyle = '#fffbe0';
      const t = (sparkle % 1) * Math.PI * 2;
      for (let i = 0; i < 3; i += 1) {
        const a = t + (i * Math.PI * 2) / 3;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 24, -14 + Math.sin(a) * 14, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  ctx.restore();
}

/** Wren, the keeper: straw hat, green tunic, watering can in hand. */
export function drawWren(ctx, wren, watering) {
  const x = wren.x;
  const y = wren.y;
  ctx.save();
  ctx.translate(x, y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(0, 34, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-8, 12); ctx.lineTo(-9, 32); ctx.moveTo(8, 12); ctx.lineTo(9, 32); ctx.stroke();
  // Tunic.
  ctx.fillStyle = '#3d7a44';
  rr(ctx, -17, -14, 34, 30, 9);
  ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(-17, 6, 34, 4);
  // Arms: one holds the watering can.
  ctx.strokeStyle = '#e8b98a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(26, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, -8); ctx.lineTo(-24, 4); ctx.stroke();
  // Head + straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -24, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(0, -32, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0, -33, 11, Math.PI, 0); ctx.fill();
  // Watering can, big and unmistakable.
  const canX = 30 * wren.facing;
  ctx.fillStyle = '#4fc3f7';
  rr(ctx, canX - 12, 2, 24, 16, 4);
  ctx.fill();
  ctx.fillStyle = '#3a9bc2';
  ctx.fillRect(canX - 16, 6, 5, 10);
  ctx.strokeStyle = '#3a9bc2';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(canX - 12, 4); ctx.quadraticCurveTo(canX - 22, -6, canX - 14, -10); ctx.stroke();
  // Water droplets while watering.
  if (watering > 0) {
    ctx.fillStyle = '#7fd4ff';
    for (let i = 0; i < 5; i += 1) {
      const dy = ((watering * 40 + i * 9) % 26);
      ctx.beginPath(); ctx.arc(canX - 14 + i * 3, 12 + dy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawTopBar(ctx, state, night) {
  panel(ctx, 0, 0, 1280, 70, '#1a1e2c');
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(0, 68, 1280, 3);
  text(ctx, 'EMBERGARDEN', 16, 30, 24, PALETTE.gold, 800);
  text(ctx, 'Plant by the moon, water by the bell.', 16, 54, 13, PALETTE.muted, 400);
  if (night) {
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath(); ctx.arc(430, 36, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9cba8';
    ctx.beginPath(); ctx.arc(424, 31, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(437, 41, 3, 0, Math.PI * 2); ctx.fill();
  }
  const season = SEASONS[seasonOf(state.day)];
  text(ctx, `DAY ${state.day} · ${season.name}`, 640, 34, 26, season.colour, 800, 'center');
  text(ctx, `${season.note} · day ${state.day} of ${TOTAL_DAYS}`, 640, 56, 12, PALETTE.muted, 400, 'center');
  // Day timer.
  const frac = state.timeLeft / DAY_SECONDS;
  ctx.fillStyle = '#10131d';
  rr(ctx, 980, 16, 140, 14, 7); ctx.fill();
  ctx.fillStyle = frac > 0.3 ? PALETTE.gold : PALETTE.danger;
  rr(ctx, 980, 16, Math.max(14, 140 * frac), 14, 7); ctx.fill();
  text(ctx, `${Math.ceil(state.timeLeft)}s`, 1128, 29, 14, PALETTE.text, 700);
  text(ctx, `🪙 ${state.coins}`, 980, 58, 20, PALETTE.gold, 800);
  text(ctx, `SCORE ${state.score}`, 1140, 58, 15, PALETTE.text, 700);
}

function drawSeedPanel(ctx, state) {
  panel(ctx, 8, 78, 196, 300);
  text(ctx, 'SEED INVENTORY', 18, 102, 14, PALETTE.gold, 800);
  CROPS.forEach((crop, i) => {
    const y = 116 + i * 42;
    if (state.selected === i) {
      ctx.fillStyle = 'rgba(242,201,76,0.18)';
      rr(ctx, 14, y - 4, 184, 38, 6); ctx.fill();
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 1.5; rr(ctx, 14, y - 4, 184, 38, 6); ctx.stroke();
    }
    drawCrop(ctx, crop, 3, 40, y + 22, 0.55, 0);
    text(ctx, `${i + 1} ${crop.name}`, 58, y + 12, 13, PALETTE.text, 700);
    text(ctx, `${crop.blurb} · $${crop.price}`, 58, y + 28, 11, PALETTE.muted, 400);
    text(ctx, `x${state.seeds[i]}`, 176, y + 20, 16, state.seeds[i] > 0 ? PALETTE.text : PALETTE.danger, 800, 'right');
  });
  panel(ctx, 8, 386, 196, 118);
  text(ctx, 'HARVEST BASKET', 18, 410, 14, PALETTE.gold, 800);
  const entries = Object.entries(state.basket);
  if (entries.length === 0) text(ctx, 'Nothing yet —', 18, 436, 13, PALETTE.muted, 400);
  if (entries.length === 0) text(ctx, 'harvest a ripe crop!', 18, 454, 13, PALETTE.muted, 400);
  entries.slice(0, 4).forEach(([id, n], i) => {
    const crop = CROPS.find((c) => c.id === id);
    text(ctx, `${crop.name} x${n}`, 18, 436 + i * 18, 13, PALETTE.text, 600);
  });
  text(ctx, `Earned today: ${state.totalEarned} coins`, 18, 492, 12, PALETTE.muted, 400);
}

function drawRightPanel(ctx, state) {
  panel(ctx, 1078, 78, 194, 196);
  text(ctx, 'SEASON CALENDAR', 1088, 102, 14, PALETTE.gold, 800);
  SEASONS.forEach((season, i) => {
    const y = 112 + i * 26;
    const current = seasonOf(state.day) === i;
    ctx.fillStyle = current ? season.colour : '#2c3247';
    rr(ctx, 1088, y, 174, 22, 5); ctx.fill();
    text(ctx, season.name, 1096, y + 16, 12, current ? '#1a1e2c' : PALETTE.text, 800);
    // Day dots within the season, at the panel's right edge.
    for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
      const dayNum = i * DAYS_PER_SEASON + d + 1;
      ctx.fillStyle = dayNum === state.day ? '#ffffff' : (dayNum < state.day ? season.colour : '#565e78');
      ctx.beginPath(); ctx.arc(1232 + d * 10, y + 11, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  });
  text(ctx, isFullMoon(state.day) ? '🌕 FULL MOON — x10!' : '🌙 moon: full on Day 7', 1088, 258, 12, isFullMoon(state.day) ? PALETTE.gold : PALETTE.muted, 700);
  panel(ctx, 1078, 282, 194, 118);
  text(ctx, 'MARKET BOARD', 1088, 306, 14, PALETTE.gold, 800);
  CROPS.slice(0, 3).forEach((crop, i) => {
    const price = state.prices[crop.id] || crop.price;
    const arrow = price >= crop.price ? '▲' : '▼';
    const colour = price >= crop.price ? '#7fd47f' : '#e5534b';
    text(ctx, `${crop.name}`, 1088, 330 + i * 24, 13, PALETTE.text, 600);
    text(ctx, `$${price} ${arrow}`, 1252, 330 + i * 24, 13, colour, 700, 'right');
  });
  text(ctx, 'sells at day end', 1088, 388, 11, PALETTE.muted, 400);
  panel(ctx, 1078, 408, 194, 96);
  text(ctx, 'WATER TANK', 1088, 432, 14, PALETTE.gold, 800);
  ctx.fillStyle = '#10131d';
  rr(ctx, 1088, 442, 174, 18, 9); ctx.fill();
  ctx.fillStyle = PALETTE.water;
  rr(ctx, 1088, 442, Math.max(18, 174 * (state.water / WATER.max)), 18, 9); ctx.fill();
  text(ctx, `${Math.round(state.water)} / ${WATER.max}  (E to water)`, 1088, 482, 12, PALETTE.text, 600);
  if (state.rainToday) text(ctx, '🌧 rain refilled the tank', 1088, 498, 11, PALETTE.water, 600);
}

function drawBottomBar(ctx, state) {
  panel(ctx, 0, 640, 1280, 80, '#1a1e2c');
  const crop = CROPS[state.selected];
  text(ctx, 'WASD MOVE', 16, 668, 14, PALETTE.text, 700);
  text(ctx, '1–5 SEED', 150, 668, 14, PALETTE.text, 700);
  text(ctx, 'SPACE PLANT', 260, 668, 14, PALETTE.text, 700);
  text(ctx, 'E WATER', 400, 668, 14, PALETTE.water, 800);
  text(ctx, 'F HARVEST', 500, 668, 14, PALETTE.gold, 800);
  text(ctx, 'P PAUSE · M MUTE', 620, 668, 14, PALETTE.muted, 600);
  text(ctx, `TOOL: WATERING CAN · SEED: ${crop.name} (${crop.blurb})`, 16, 700, 14, PALETTE.gold, 700);
  text(ctx, isFrostNight(state.day) ? '❄ FROST TONIGHT — water every bed!' : 'Bell rings at 0s — the day ends cleanly.', 760, 700, 13, isFrostNight(state.day) ? PALETTE.frost : PALETTE.muted, 700);
}

function drawBeds(ctx, world) {
  const state = world.state;
  for (let i = 0; i < state.beds.length; i += 1) {
    const col = i % BEDS.cols;
    const row = Math.floor(i / BEDS.cols);
    const x = BEDS.x + col * (BEDS.w + BEDS.gapX);
    const y = BEDS.y + row * (BEDS.h + BEDS.gapY);
    const bed = state.beds[i];
    const under = world.bedUnderWren() === i;
    // Soil.
    ctx.fillStyle = bed.watered ? PALETTE.soilWet : PALETTE.soil;
    rr(ctx, x, y, BEDS.w, BEDS.h, 10);
    ctx.fill();
    ctx.strokeStyle = under ? PALETTE.gold : PALETTE.soilEdge;
    ctx.lineWidth = under ? 3 : 1.5;
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let f = 1; f < 4; f += 1) {
      ctx.beginPath(); ctx.moveTo(x + 12, y + (f * BEDS.h) / 4); ctx.lineTo(x + BEDS.w - 12, y + (f * BEDS.h) / 4); ctx.stroke();
    }
    if (bed.wilted) {
      text(ctx, '🥀 WILTED', x + BEDS.w / 2, y + BEDS.h / 2 + 6, 18, '#c9a0a0', 800, 'center');
      continue;
    }
    if (bed.crop) {
      const crop = cropOf(bed);
      const stage = world.stageOf(bed);
      const cx = x + BEDS.w / 2;
      const cy = y + BEDS.h - 18;
      drawCrop(ctx, crop, stage, cx, cy, 1.15, stage === 3 ? bed.sparkle : 0);
      if (stage === 3) {
        ctx.fillStyle = 'rgba(242,201,76,0.9)';
        rr(ctx, cx - 42, y + 6, 84, 20, 10); ctx.fill();
        text(ctx, 'READY · F', cx, y + 21, 12, '#1a1e2c', 800, 'center');
      } else {
        text(ctx, `${crop.name} · ${['sprout', 'young', 'flowering', 'ripe'][stage]}`, cx, y + 20, 12, 'rgba(244,239,228,0.85)', 600, 'center');
      }
    } else {
      text(ctx, 'empty bed — plant here', x + BEDS.w / 2, y + BEDS.h / 2 + 5, 13, 'rgba(244,239,228,0.45)', 600, 'center');
    }
  }
}

function drawBackground(ctx, state, night) {
  const season = SEASONS[seasonOf(state.day)];
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, night ? '#141a2e' : season.sky);
  grad.addColorStop(0.6, '#2a2f42');
  grad.addColorStop(1, '#1d2233');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  // Sun by day; at night the moon rides in the top bar instead, where no
  // panel can hide it (the garden sky is covered by the top bar's panel).
  if (!night) {
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(1150, 120, 28, 0, Math.PI * 2); ctx.fill();
  } else {
    // Stars over the garden.
    ctx.fillStyle = 'rgba(244,234,208,0.9)';
    for (let i = 0; i < 36; i += 1) {
      const sx = 220 + ((i * 173) % 830);
      const sy = 80 + ((i * 97) % 120);
      ctx.fillRect(sx, sy, 3, 3);
    }
    ctx.fillStyle = 'rgba(10,14,40,0.32)';
    ctx.fillRect(200, 76, 884, 560);
  }
  // Ash hills on the horizon.
  ctx.fillStyle = '#232838';
  ctx.beginPath();
  ctx.moveTo(0, 640);
  for (let x = 0; x <= 1280; x += 80) ctx.lineTo(x, 600 + Math.sin(x * 0.01) * 14);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  // Grass strip the beds sit on.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(200, 76, 884, 560);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 40; i += 1) {
    const gx = 210 + ((i * 97) % 860);
    const gy = 90 + ((i * 53) % 530);
    ctx.fillRect(gx, gy, 3, 8);
  }
}

function drawBanner(ctx, state) {
  if (!state.banner || state.bannerTime <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, state.bannerTime);
  ctx.fillStyle = 'rgba(20,22,34,0.92)';
  const w = Math.min(760, 40 + state.banner.length * 12);
  // Low banner over the grass strip below the beds, so it never hides Wren.
  rr(ctx, 640 - w / 2, 594, w, 44, 12); ctx.fill();
  ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 2; rr(ctx, 640 - w / 2, 594, w, 44, 12); ctx.stroke();
  text(ctx, state.banner, 640, 623, 20, PALETTE.gold, 800, 'center');
  ctx.restore();
}

function drawPests(ctx, state) {
  if (state.snail) {
    text(ctx, '🐌', state.snail.x - 12, state.snail.y + 8, 26, PALETTE.text, 400, 'left');
    text(ctx, 'SNAIL! step on it', state.snail.x - 40, state.snail.y - 18, 11, PALETTE.text, 700, 'center');
  }
  if (state.crow) {
    text(ctx, '🐦‍⬛', state.crow.x - 14, state.crow.y + 8, 26, PALETTE.text, 400, 'left');
    text(ctx, 'CROW!', state.crow.x, state.crow.y - 14, 11, PALETTE.danger, 800, 'center');
  }
}

function drawTitle(ctx, world) {
  const state = world.state;
  drawBackground(ctx, state, false);
  // Hide the day sun behind the title overlay so it cannot read as a smudge.
  ctx.fillStyle = '#1d2233';
  ctx.fillRect(1090, 60, 130, 130);
  ctx.fillStyle = 'rgba(20,22,34,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'EMBERGARDEN', 640, 200, 72, PALETTE.gold, 800, 'center');
  text(ctx, 'Grow Light in the Ash Season', 640, 250, 30, PALETTE.text, 600, 'center');
  text(ctx, '"Plant by the moon, water by the bell."', 640, 296, 22, PALETTE.muted, 400, 'center');
  text(ctx, '12 days · 4 seasons · 5 crops · 1 watering can', 640, 350, 18, PALETTE.text, 600, 'center');
  text(ctx, 'Radish 1 day · Carrot 2 · Sunbean 3 · Pumpkin 4 · Moonmelon 7 — full moon pays x10', 640, 382, 16, PALETTE.muted, 400, 'center');
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 490, 420, 300, 54, 12); ctx.fill();
  text(ctx, 'PRESS ENTER TO PLANT', 640, 455, 20, '#1a1e2c', 800, 'center');
  text(ctx, 'WASD move · 1–5 seed · SPACE plant · E water · F harvest', 640, 520, 15, PALETTE.muted, 600, 'center');
  text(ctx, `Best season: ${world.best || 0} coins`, 640, 560, 15, PALETTE.gold, 700, 'center');
}

function drawDayEnd(ctx, world) {
  const state = world.state;
  drawPlay(ctx, world, false);
  ctx.fillStyle = 'rgba(20,22,34,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 340, 150, 600, 380, '#232838');
  const log = state.dayLog[state.dayLog.length - 1];
  text(ctx, `DAY ${state.day - 1} DONE — THE BELL RINGS`, 640, 200, 24, PALETTE.gold, 800, 'center');
  if (log) {
    text(ctx, `Harvested: ${Object.entries(log.harvested).map(([id, n]) => `${CROPS.find((c) => c.id === id).name} x${n}`).join(' · ') || 'nothing yet'}`, 640, 250, 16, PALETTE.text, 600, 'center');
    text(ctx, `Wilted: ${log.wilted} bed${log.wilted === 1 ? '' : 's'}${log.wilted === 0 && state.harvestCount >= 0 ? ' · Perfect Day +25' : ''}`, 640, 282, 16, log.wilted > 0 ? PALETTE.danger : '#7fd47f', 600, 'center');
    text(ctx, `Coins: ${log.coins} · Score: ${state.score}`, 640, 314, 16, PALETTE.text, 600, 'center');
  }
  text(ctx, `Tomorrow: DAY ${state.day} · ${SEASONS[seasonOf(state.day)].name}${isFullMoon(state.day) ? ' · FULL MOON — Moonmelon x10!' : ''}${isFrostNight(state.day) ? ' · FROST NIGHT — water every bed!' : ''}`, 640, 360, 16, PALETTE.gold, 700, 'center');
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 490, 400, 300, 54, 12); ctx.fill();
  text(ctx, 'ENTER — NEXT DAY', 640, 435, 20, '#1a1e2c', 800, 'center');
}

function drawMarket(ctx, world) {
  const state = world.state;
  drawPlay(ctx, world, false);
  ctx.fillStyle = 'rgba(20,22,34,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 300, 130, 680, 430, '#232838');
  text(ctx, '🌻 WEEKLY MARKET — DAY ' + state.day, 640, 180, 26, PALETTE.gold, 800, 'center');
  text(ctx, 'Sell the week\'s harvest at today\'s prices — then buy rare seed.', 640, 214, 15, PALETTE.muted, 400, 'center');
  CROPS.forEach((crop, i) => {
    const y = 250 + i * 52;
    const price = state.prices[crop.id] || crop.price;
    drawCrop(ctx, crop, 3, 360, y + 22, 0.8, 0);
    text(ctx, crop.name, 400, y + 18, 16, PALETTE.text, 700);
    text(ctx, `${crop.blurb} · base $${crop.price}`, 400, y + 38, 12, PALETTE.muted, 400);
    text(ctx, `TODAY $${price}`, 900, y + 26, 18, price >= crop.price ? '#7fd47f' : '#e5534b', 800, 'right');
    text(ctx, `seed $${crop.seedPrice} · you hold x${state.seeds[i]}`, 560, y + 26, 13, PALETTE.muted, 600);
  });
  text(ctx, `Your coins: ${state.coins} · press ENTER to start Day ${state.day}`, 640, 520, 16, PALETTE.gold, 700, 'center');
}

function drawSeasonEnd(ctx, world) {
  const state = world.state;
  drawBackground(ctx, state, true);
  ctx.fillStyle = 'rgba(20,22,34,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 90, 700, 520, '#232838');
  text(ctx, 'ASH WINTER — FINAL HARVEST', 640, 140, 30, PALETTE.frost, 800, 'center');
  text(ctx, 'The season ends. The garden sleeps under ash and frost.', 640, 172, 15, PALETTE.muted, 400, 'center');
  text(ctx, `${state.totalEarned} COINS EARNED`, 640, 230, 34, PALETTE.gold, 800, 'center');
  text(ctx, `SCORE ${state.score} · BEST ${Math.max(world.best || 0, state.score)}`, 640, 268, 18, PALETTE.text, 700, 'center');
  text(ctx, `Perfect days: ${state.perfectDays} · Best combo: x${state.comboBest}`, 640, 300, 15, PALETTE.text, 600, 'center');
  let y = 340;
  for (const crop of CROPS) {
    const n = state.totalHarvested[crop.id] || 0;
    text(ctx, `${crop.name}`, 400, y, 15, PALETTE.text, 600);
    text(ctx, `x${n} harvested`, 880, y, 15, PALETTE.text, 600, 'right');
    y += 26;
  }
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, 490, 520, 300, 54, 12); ctx.fill();
  text(ctx, 'R — PLANT AGAIN', 640, 555, 20, '#1a1e2c', 800, 'center');
}

function drawPlay(ctx, world, night) {
  const state = world.state;
  drawBackground(ctx, state, night);
  drawBeds(ctx, world);
  drawPests(ctx, state);
  drawWren(ctx, state.wren, state.wren.watering);
  drawTopBar(ctx, state, night);
  drawSeedPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawBottomBar(ctx, state);
  drawBanner(ctx, state);
  if (state.paused) {
    ctx.fillStyle = 'rgba(20,22,34,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    text(ctx, 'PAUSED — P to resume', 640, 360, 30, PALETTE.text, 800, 'center');
  }
}

/** Draw the whole game for the world's current screen. */
export function render(ctx, world) {
  const screen = world.state.screen;
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  else if (screen === SCREEN_DAY_END) drawDayEnd(ctx, world);
  else if (screen === SCREEN_MARKET) drawMarket(ctx, world);
  else if (screen === SCREEN_SEASON_END) drawSeasonEnd(ctx, world);
  else drawPlay(ctx, world, world.isFullMoon());
}
