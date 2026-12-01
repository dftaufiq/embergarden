// Every tuning number, crop and colour in one place. The garden is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** One in-game day lasts this long in real seconds. */
export const DAY_SECONDS = 60;

/** The garden runs 12 days: 3 days per season, Spring to Ash Winter. */
export const DAYS_PER_SEASON = 3;
export const TOTAL_DAYS = 12;

/** Beds: 3 columns by 4 rows, the hero of the screen. */
export const BEDS = { cols: 3, rows: 4, x: 216, y: 84, w: 272, h: 118, gapX: 18, gapY: 12 };

/** Wren, the garden keeper. */
export const WREN = { width: 46, height: 78, speed: 340 };

/** Water tank: 100 units, a full watering pass costs this much per bed. */
export const WATER = { max: 100, perBed: 9, rainRefill: 35, start: 80 };

/** The five seeds. days = days to ripen; price = base market price in coins. */
export const CROPS = [
  { id: 'radish', name: 'RADISH', days: 1, price: 6, colour: '#e5484d', leaf: '#3fae5a', seedPrice: 2, blurb: '1 day' },
  { id: 'carrot', name: 'CARROT', days: 2, price: 12, colour: '#f28c28', leaf: '#57a773', seedPrice: 4, blurb: '2 days' },
  { id: 'sunbean', name: 'SUNBEAN', days: 3, price: 18, colour: '#f2c94c', leaf: '#2e8b57', seedPrice: 6, blurb: '3 days' },
  { id: 'pumpkin', name: 'PUMPKIN', days: 4, price: 28, colour: '#e8722a', leaf: '#3d8b40', seedPrice: 9, blurb: '4 days' },
  { id: 'moonmelon', name: 'MOONMELON', days: 7, price: 80, colour: '#a8c8f0', leaf: '#7fb069', seedPrice: 20, blurb: '7 days · moon x10' },
];

export const SEASONS = [
  { id: 'spring', name: 'SPRING', colour: '#7fb069', sky: '#2b4a5e', note: 'soft rain' },
  { id: 'summer', name: 'SUMMER', colour: '#f2c94c', sky: '#3a3a4a', note: 'long light' },
  { id: 'autumn', name: 'AUTUMN', colour: '#e8722a', sky: '#41324a', note: 'golden wind' },
  { id: 'winter', name: 'ASH WINTER', colour: '#a8c8f0', sky: '#232838', note: 'frost nights' },
];

/** Days (1-based) on which the moon is full: Moonmelon pays x10. */
export const FULL_MOON_DAYS = [7];

/** Frost strikes on these nights: dry crops wilt unless watered that day. */
export const FROST_DAYS = [10, 11, 12];

/** Market: prices drift each day around the base price. */
export const MARKET = { drift: 0.35, weeklyBonus: 1.25 };

/** Combo: consecutive harvests without a wilt multiply the payout. */
export const COMBO = { step: 3, max: 3 };

export const PALETTE = {
  backdrop: '#1d2233',
  panel: '#232838',
  panelEdge: '#3a415c',
  soil: '#4a3226',
  soilWet: '#3a271d',
  soilEdge: '#6b4a34',
  grass: '#2e4a2f',
  text: '#f4efe4',
  muted: '#a8aec4',
  gold: '#f2c94c',
  water: '#4fc3f7',
  danger: '#e5534b',
  frost: '#a8c8f0',
  moon: '#f4ead0',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best season total is kept between visits (this browser only). */
export const BEST_KEY = 'embergarden.best';
