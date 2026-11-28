// Gobble Dash — Turkey Run: tuning and stage table.
// One place for every number the rest of the game reads: canvas size,
// physics, speeds, scoring, and the five stages of the escape — a
// 1,200-metre run from the farmyard to the dining-room door.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612;
export const LEVEL_LENGTH = 12000;
export const ESCAPE_X = 11780;
export const STEP = 1 / 60;
// One metre is ten pixels: the whole run is 1,200 m.
export const PX_PER_METRE = 10;

export const TURKEY = {
  width: 58,
  height: 52,
  walkSpeed: 135,
  dashSpeed: 280,
  dashTime: 0.35,
  dashCooldown: 0.6,
  jumpSpeed: 660,
  gravity: 1500,
  // Smooth movement: the turkey accelerates into a run and eases out of
  // one instead of snapping between speeds.
  accel: 1500,
  decel: 2100,
  airAccel: 900,
};

export const FARMER = {
  width: 62,
  height: 92,
  patrolSpeed: 78,
  chaseSpeed: 160,
  searchSpeed: 110,
  sightRange: 430,
  closeRange: 130,
  loseSightTime: 2.4,
  throwEvery: 2.6,
  throwRange: 520,
  accel: 1000,
  // Knife wind-up: the farmer pauses and raises his arm this long
  // before a throw, so the throw is always telegraphed.
  windup: 0.5,
};

// The farmer's dog, loose in the garden: faster than a walking turkey,
 // slower than a dash, and it gives up once it loses the scent.
export const DOG = {
  width: 56,
  height: 40,
  patrolSpeed: 60,
  chaseSpeed: 168,
  sightRange: 360,
  giveUpTime: 1.8,
  accel: 1400,
};

// A falling knife hangs in the air, whistling, this long before it
// drops — the telegraph that makes every knife dodgeable.
export const KNIFE_WARN = 0.5;

export const SCORE = {
  corn: 10,
  feather: 25,
  pie: 50,
  escapeBonus: 500,
  lifeBonus: 100,
  nearMiss: 5,
  // Combo: each pickup in a row without a hit adds 25% more,
  // up to double. A hit resets it.
  comboStep: 0.25,
  comboMax: 2,
};

// Five stages, each 2,400 px (240 m) long, each with its own look and
// its own hazards. The garden brings the dog; the dining room brings
// rolling pins, hot pans and gravy to slip on.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    from: 0,
    to: 2400,
    skyTop: '#f7b733',
    skyBottom: '#fde8b0',
    ground: '#a4713a',
    grass: '#7da23f',
    label: 'Stage 1 — Farmyard',
    hint: 'The farmer is patrolling. Grab corn, stay out of sight!',
    knifeRate: 0,
    farmerBoost: 0,
  },
  {
    id: 'barn',
    name: 'BARN',
    from: 2400,
    to: 4800,
    skyTop: '#8a4b2a',
    skyBottom: '#c97e46',
    ground: '#6e4526',
    grass: '#b98a3e',
    label: 'Stage 2 — Barn',
    hint: 'Knives drop from the loft! Hide behind the hay bales.',
    knifeRate: 0.95,
    farmerBoost: 12,
  },
  {
    id: 'garden',
    name: 'GARDEN',
    from: 4800,
    to: 7200,
    skyTop: '#7fb069',
    skyBottom: '#dcefb3',
    ground: '#5d7a3a',
    grass: '#4c9a4c',
    label: 'Stage 3 — Garden',
    hint: 'The dog is loose! Dash past it and mind the knives.',
    knifeRate: 0.4,
    farmerBoost: 18,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    from: 7200,
    to: 9600,
    skyTop: '#5c2e1e',
    skyBottom: '#a34d2d',
    ground: '#4a2c1c',
    grass: '#c98f4e',
    label: 'Stage 4 — Kitchen',
    hint: 'The oven is hot and the pans are hissing. Time your run!',
    knifeRate: 0.7,
    farmerBoost: 18,
  },
  {
    id: 'dining',
    name: 'DINING ROOM',
    from: 9600,
    to: 12000,
    skyTop: '#3e2a4e',
    skyBottom: '#8a5a7a',
    ground: '#3a2430',
    grass: '#c9a227',
    label: 'Stage 5 — Dining Room',
    hint: 'Rolling pins roll and gravy slows you. The door is near!',
    knifeRate: 0.5,
    farmerBoost: 24,
  },
];

export function stageAt(x) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (x >= STAGES[i].from) return STAGES[i];
  }
  return STAGES[0];
}

export function stageIndexAt(x) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (x >= STAGES[i].from) return i;
  }
  return 0;
}
