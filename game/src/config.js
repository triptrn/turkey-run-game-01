// Gobble Dash — Turkey Run: tuning and stage table.
// One place for every number the rest of the game reads: canvas size,
// physics, speeds, scoring, and the six stages of the escape — a
// 1,800-metre run from the farmyard to the back door and freedom.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612;
export const LEVEL_LENGTH = 18000;
export const ESCAPE_X = 17780;
export const STEP = 1 / 60;
// One metre is ten pixels: the whole run is 1,800 m.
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

// A mousetrap snaps shut this long after the turkey steps close — the
// telegraph that makes every trap dodgeable.
export const TRAP_WARN = 0.5;

// A falling knife hangs in the air, whistling, this long before it
// drops — the telegraph that makes every knife dodgeable.
export const KNIFE_WARN = 0.5;

// The sprint meter: dashing drains it, running refills it, and every
// corn cob tops it up. Empty means no dash until it recovers.
export const SPRINT = {
  max: 100,
  dashCost: 20,
  regenPerSecond: 30,
  cornBonus: 8,
};

// Every stage's door stays shut until the turkey collects this many
// corn cobs in that stage — the stage objective.
export const OBJECTIVE_CORN = 5;

// The farmer's alert meter: 0 calm, 100 chasing. It climbs while the
// turkey is in sight and falls while it hides; the farmer only gives
// chase once it is full, so a careful turkey can slip past him.
export const ALERT = {
  gainVisible: 70,
  gainNear: 15,
  decay: 14,
  chaseAt: 100,
};

export const SCORE = {
  corn: 10,
  feather: 25,
  pie: 50,
  goldFeather: 100,
  pepper: 50,
  magnet: 50,
  // Golden corn: the GOLD RUSH pickup, worth more and doubling
  // every point that follows while the rush lasts.
  goldCorn: 50,
  // Pocket watch: time itself slows down for a few seconds.
  watch: 50,
  escapeBonus: 500,
  lifeBonus: 100,
  nearMiss: 5,
  // Combo: each pickup in a row without a hit adds 25% more,
  // up to double. A hit resets it.
  comboStep: 0.25,
  comboMax: 2,
};

// Power-up durations, in seconds.
export const POWERUPS = {
  goldInvuln: 3,
  pepperSpeed: 6,
  pepperMultiplier: 1.35,
  magnetTime: 8,
  magnetRange: 260,
  // GOLD RUSH: every point doubles while the rush lasts.
  goldRushTime: 6,
  // Pocket watch: the world crawls at 45% speed for this long.
  slowmoTime: 3,
};

// Falling pots: they hang in the air, whistling, this long before
// they drop — the telegraph that makes every pot dodgeable.
export const POT = {
  warn: 0.5,
  fallSpeed: 520,
  stayTime: 1.2,
  spawnEvery: 2.8,
};

// The boss sprint: at the back door the farmer stops chasing and
// starts HUNTING — a telegraphed wind-up, then a sprint burst
// faster than a walking turkey, slower than a dash.
export const BOSS = {
  every: 3.5,
  windup: 0.4,
  sprintTime: 1.1,
  sprintSpeed: 250,
};

// Six stages, each 3,000 px (300 m) long, each with its own look and
// its own hazards. The garden brings the dog; the dining room brings
// rolling pins, hot pans and gravy; the back door brings the final chase.
export const STAGES = [
  {
    id: 'farmyard',
    name: 'FARMYARD',
    from: 0,
    to: 3000,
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
    from: 3000,
    to: 6000,
    skyTop: '#8a4b2a',
    skyBottom: '#c97e46',
    ground: '#6e4526',
    grass: '#b98a3e',
    label: 'Stage 2 — Barn',
    hint: 'Knives drop from the loft! Hide behind the hay bales.',
    knifeRate: 0.75,
    farmerBoost: 12,
  },
  {
    id: 'garden',
    name: 'GARDEN',
    from: 6000,
    to: 9000,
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
    from: 9000,
    to: 12000,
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
    from: 12000,
    to: 15000,
    skyTop: '#3e2a4e',
    skyBottom: '#8a5a7a',
    ground: '#3a2430',
    grass: '#c9a227',
    label: 'Stage 5 — Dining Room',
    hint: 'Rolling pins roll and gravy slows you. The door is near!',
    knifeRate: 0.5,
    farmerBoost: 24,
  },
  {
    id: 'backdoor',
    name: 'BACK DOOR',
    from: 15000,
    to: 18000,
    skyTop: '#0f1e3a',
    skyBottom: '#2c4a7a',
    ground: '#2a2a34',
    grass: '#7ee081',
    label: 'Stage 6 — Back Door',
    hint: 'Freedom is one door away — and he knows it. RUN!',
    knifeRate: 0.3,
    farmerBoost: 25,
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
