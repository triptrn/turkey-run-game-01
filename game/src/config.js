// Gobble Dash — Turkey Run: tuning and stage table.
// One place for every number the rest of the game reads: canvas size,
// physics, speeds, scoring, and the three stages of the escape.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612;
export const LEVEL_LENGTH = 7200;
export const ESCAPE_X = 6980;
export const STEP = 1 / 60;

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

// A falling knife hangs in the air, whistling, this long before it
// drops — the telegraph that makes every knife dodgeable.
export const KNIFE_WARN = 0.5;

export const SCORE = {
  corn: 10,
  feather: 25,
  escapeBonus: 500,
  lifeBonus: 100,
  nearMiss: 5,
  // Combo: each corn/feather in a row without a hit adds 25% more,
  // up to double. A hit resets it.
  comboStep: 0.25,
  comboMax: 2,
};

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
    knifeRate: 1.15,
    farmerBoost: 12,
  },
  {
    id: 'kitchen',
    name: 'KITCHEN',
    from: 4800,
    to: 7200,
    skyTop: '#5c2e1e',
    skyBottom: '#a34d2d',
    ground: '#4a2c1c',
    grass: '#c98f4e',
    label: 'Stage 3 — Kitchen',
    hint: 'The oven is hot and the knives are out. The back door is near!',
    knifeRate: 0.7,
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
