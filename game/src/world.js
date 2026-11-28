// Gobble Dash — Turkey Run: the world.
// Builds the six-stage escape route (farmyard, barn, garden, kitchen,
// dining room, back door), runs the turkey's physics, the farmer's hunt
// (with his alert meter), the dog, the knives, the oven, the traps and
// the power-ups, and keeps score, distance, lives and the win/lose
// state. Everything here is pure game logic; render.js only draws what
// this file reports.
import { ALERT, BOSS, DOG, ESCAPE_X, FARMER, GROUND_Y, KNIFE_WARN, LEVEL_LENGTH, OBJECTIVE_CORN, POT, POWERUPS, PX_PER_METRE, SCORE, SPRINT, STAGES, TRAP_WARN, TURKEY, stageIndexAt } from './config.js';
import { makeRandom, range } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_SPOTTED = 1;
export const EVENT_HURT = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_COLLECT = 16;

export const FARMER_PATROL = 'patrol';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';
export const FARMER_RETURN = 'return';

function buildLevel(rng) {
  const corn = [];
  const feathers = [];
  const bales = [];
  const stuckKnives = [];
  const ovens = [];
  const pans = [];
  const puddles = [];
  const pies = [];
  const fences = [];
  const traps = [];
  const scarecrows = [];
  const swingPans = [];
  const goldFeathers = [];
  const pepperShoes = [];
  const magnets = [];
  const hearts = [];
  // Corn trails the whole route; feathers sit higher and rarer.
  for (let x = 320; x < LEVEL_LENGTH - 300; x += 1) {
    const gap = range(rng, 150, 260);
    x += gap;
    if (x > LEVEL_LENGTH - 300) break;
    corn.push({ x, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
    if (rng() < 0.22) corn.push({ x: x + 46, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  for (let i = 0; i < 20; i += 1) {
    const x = 900 + i * 830 + range(rng, -120, 120);
    feathers.push({ x, y: GROUND_Y - 150 - rng() * 60, taken: false, bob: rng() * 6.28 });
  }
  // Hide spots: hay bales outdoors, wooden crates indoors. One or two
  // per stage, always near where the farmer patrols.
  const baleSpots = [700, 1500, 2050, 2900, 3600, 4300, 5200, 5900, 6500, 6900, 7800, 8500, 9300, 10100, 10900, 11400, 12300, 12900, 13800, 14400, 15300, 15900, 16800, 17400];
  for (const spot of baleSpots) {
    bales.push({ x: spot + range(rng, -50, 50), width: 96, height: 74, kind: spot >= 9000 && spot < 15000 ? 'crate' : 'bale' });
  }
  // Knives stuck in the ground: jump them or lose a life.
  const knifeSpots = [1150, 1850, 2750, 3350, 4050, 4650, 5900, 6150, 6650, 7650, 8150, 8950, 9750, 10450, 11200, 12100, 12800, 13600, 14300, 15200, 16000, 16800, 17400];
  for (const spot of knifeSpots) {
    stuckKnives.push({ x: spot + range(rng, -40, 40), width: 22, height: 54 });
  }
  // Two ovens guard the kitchen stage.
  ovens.push({ x: 9750, width: 150, cycle: 0, hot: false });
  ovens.push({ x: 10650, width: 150, cycle: 1.4, hot: false });
  // Hot pans: smaller than ovens, same cycling heat, in the kitchen
  // and the dining room.
  pans.push({ x: 9500, width: 90, cycle: 0.6, hot: false });
  pans.push({ x: 10900, width: 90, cycle: 1.8, hot: false });
  pans.push({ x: 12100, width: 90, cycle: 1.1, hot: false });
  pans.push({ x: 14100, width: 90, cycle: 2.2, hot: false });
  // Gravy puddles: no damage, but wading through one slows the turkey.
  puddles.push({ x: 10100, width: 150 });
  puddles.push({ x: 12600, width: 170 });
  puddles.push({ x: 13300, width: 150 });
  // Pumpkin-pie slices: rare, one per stage from the barn on, each
  // worth a shield that eats the next hit.
  for (const spot of [3300, 7800, 11500, 13900, 16200]) {
    pies.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  // Hay fences: low wooden fences the turkey must jump, not run through.
  // Narrow on purpose: a walk-speed jump just clears one. Spaced well
  // clear of the stuck knives, so a jump over one never lands on the
  // next hazard.
  for (const spot of [1500, 5200, 8300, 15600, 17000]) {
    fences.push({ x: spot + range(rng, -30, 30), width: 40, height: 46 });
  }
  // Mousetraps: they click open as the turkey nears and snap shut
  // half a second later — step away while the jaws are open.
  for (const spot of [9600, 10400, 12700, 14600, 15800]) {
    traps.push({ x: spot + range(rng, -30, 30), state: 'armed', warn: 0 });
  }
  // Scarecrows: harmless-looking until the turkey gets close, then
  // their arms flap and the turkey is startled half to a standstill.
  for (const spot of [2200, 7300, 15600]) {
    scarecrows.push({ x: spot, cooldown: 0, boo: 0 });
  }
  // Pans that swing from the barn and kitchen beams on long chains: a
  // slow, visible pendulum that dips to the floor at the bottom of its
  // swing — time the pass, do not walk into the swing. The swing is
  // narrow on purpose, so it never blankets a neighbouring hazard.
  for (const spot of [3800, 5600, 9900, 11300]) {
    swingPans.push({ x: spot, pivotY: 120, len: 460, phase: rng() * 6.28, angle: 0, headX: spot, headY: 580 });
  }
  // The power-ups: golden feather (invincible), pepper shoes (super
  // speed), corn magnet (corn flies to you) and extra hearts.
  for (const spot of [4800, 10800, 15600]) {
    goldFeathers.push({ x: spot, y: GROUND_Y - 160, taken: false, bob: rng() * 6.28 });
  }
  for (const spot of [6800, 13200]) {
    pepperShoes.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  for (const spot of [8800, 14800]) {
    magnets.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  for (const spot of [5800, 11800, 16800]) {
    hearts.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  // Golden corn: rare glowing cobs that start a GOLD RUSH — every
  // point doubles for six seconds. One per outdoor stage, one indoors.
  const goldCorn = [];
  for (const spot of [2400, 7200, 11700, 16500]) {
    goldCorn.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  // Pocket watches: two of them, hidden off the main line. Grab one
  // and the whole world crawls at 45% speed for three seconds.
  const watches = [];
  for (const spot of [5500, 14200]) {
    watches.push({ x: spot, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  return { corn, feathers, bales, stuckKnives, ovens, pans, puddles, pies, fences, traps, scarecrows, swingPans, goldFeathers, pepperShoes, magnets, hearts, goldCorn, watches };
}

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRandom(seed),
    state: null,
    level: null,
    farmer: null,
    knives: [],
    // Juice: one small pool of short-lived particles (feathers, sparks,
    // dust, leaves, speed lines). Capped so the frame stays cheap.
    particles: [],
    shake: 0,
    combo: 0,
    comboTimer: 0,
    // Floating score text: "+10", "CLOSE CALL!" and friends, rising
    // off the turkey and fading. Capped so the frame stays cheap.
    floaters: [],
    // Slow motion: seconds left (real time) and the speed factor.
    // A pocket watch sets a long gentle slow-mo; a close call sets
    // a short, sharp one. main.js applies the factor to the loop.
    slowmo: 0,
    slowmoFactor: 0.45,
    // Falling pots in the kitchen: live pots and their spawn clock.
    pots: [],
    potTimer: 2,
    steamTimer: 0.3,
    fireflyTimer: 0.2,
    butterflyTimer: 0.5,
    bossWarned: false,
    stageBanner: null,
    prevStage: -1,
    leafTimer: 0.5,
    dustTimer: 0.2,
    time: 0,
    knifeTimer: 0,
    throwTimer: 0,
    message: '',
    messageTime: 0,
    best: 0,
    // The farmer's suspicion, 0 calm to 100 chasing.
    alert: 0,
    // Corn collected per stage: each stage's door opens at 5.
    stageCorn: [0, 0, 0, 0, 0, 0],
    finalChase: false,
  };
  world.reset = function reset() {
    world.rng = makeRandom(seed);
    world.level = buildLevel(world.rng);
    world.knives = [];
    world.pins = [];
    world.pinTimer = 3;
    world.barrels = [];
    world.barrelTimer = 3;
    world.particles = [];
    world.shake = 0;
    world.combo = 0;
    world.comboTimer = 0;
    world.floaters = [];
    world.slowmo = 0;
    world.slowmoFactor = 0.45;
    world.pots = [];
    world.potTimer = 2;
    world.steamTimer = 0.3;
    world.fireflyTimer = 0.2;
    world.butterflyTimer = 0.5;
    world.bossWarned = false;
    world.prevStage = -1;
    world.stageBanner = null;
    world.leafTimer = 0.5;
    world.dustTimer = 0.2;
    world.time = 0;
    world.knifeTimer = 2;
    world.throwTimer = 2;
    world.caughtPlayed = false;
    world.message = '';
    world.messageTime = 0;
    world.alert = 0;
    world.stageCorn = [0, 0, 0, 0, 0, 0];
    world.finalChase = false;
    // The garden dog: patrols its kennel until the turkey comes close.
    world.dog = {
      x: 6500,
      y: GROUND_Y - DOG.height,
      vx: 0,
      width: DOG.width,
      height: DOG.height,
      facing: -1,
      mode: 'patrol',
      patrolMin: 6200,
      patrolMax: 6800,
      loseTimer: 0,
      barked: false,
      stepTimer: 0,
    };
    world.state = {
      screen: 'title',
      outcome: null,
      score: 0,
      distance: 0,
      lives: 3,
      stage: 0,
      over: false,
      escaped: false,
      turkey: {
        x: 130,
        y: GROUND_Y - TURKEY.height,
        vx: 0,
        vy: 0,
        width: TURKEY.width,
        height: TURKEY.height,
        facing: 1,
        onGround: true,
        dashTime: 0,
        dashCooldown: 0,
        hidden: false,
        invuln: 0,
        shield: false,
        // Power-up timers, in seconds: 0 means the power is off.
        goldTime: 0,
        pepperTime: 0,
        magnetTime: 0,
        // GOLD RUSH: every point doubles while this runs.
        goldRushTime: 0,
        // Blinking: the turkey shuts its eye for a blink now and then.
        blinkT: 2,
        blink: 0,
        startled: 0,
        // The sprint meter: dashing drains it, running refills it.
        sprint: SPRINT.max,
        stepTimer: 0,
        checkpoint: 130,
        // Squash-and-stretch: 1 is rest; jump stretches, landing squashes.
        squashX: 1,
        squashY: 1,
        // Forward lean while running fast, eased toward the speed.
        lean: 0,
        // Time spent airborne; a long fall lands heavier.
        airTime: 0,
      },
      farmer: {
        x: 1100,
        y: GROUND_Y - FARMER.height,
        vx: 0,
        width: FARMER.width,
        height: FARMER.height,
        facing: -1,
        mode: FARMER_PATROL,
        patrolMin: 950,
        patrolMax: 1500,
        lastSeenX: 1100,
        loseTimer: 0,
        searchTimer: 0,
        spottedFlash: 0,
        windup: 0,
        stepTimer: 0,
        // Boss sprint (back door only): a countdown to the next
        // sprint, then a telegraphed wind-up, then the sprint itself.
        bossTimer: BOSS.every,
        bossWindup: 0,
        bossSprint: 0,
      },
    };
    world.farmer = world.state.farmer;
  };
  world.reset();
  return world;
}

// Is the turkey tucked behind a hay bale and crouched? Then the farmer
// cannot see it, however close he stands.
export function turkeyHidden(world) {
  const t = world.state.turkey;
  if (!t.crouch) return false;
  for (const bale of world.level.bales) {
    if (Math.abs(t.x + t.width / 2 - (bale.x + bale.width / 2)) < bale.width / 2 + 46) return true;
  }
  return false;
}

function farmerSeesTurkey(world) {
  const t = world.state.turkey;
  const f = world.state.farmer;
  if (t.hidden || t.invuln > 1.2) return false;
  const dx = t.x + t.width / 2 - (f.x + f.width / 2);
  const dist = Math.abs(dx);
  if (dist > FARMER.sightRange) return false;
  if (dist > FARMER.closeRange && Math.sign(dx) !== f.facing) return false;
  if (Math.abs(t.y + t.height - (GROUND_Y)) > 140 && t.y + t.height < GROUND_Y - 140) return false;
  return true;
}

// --- Particles ----------------------------------------------------------
// One small pool, swap-remove, no per-frame allocation beyond the
// particle objects themselves (capped at 140, each living < 1.5s).
const MAX_PARTICLES = 140;

function spawnParticle(world, kind, x, y, vx, vy, life, size, color) {
  if (world.particles.length >= MAX_PARTICLES) return;
  world.particles.push({ kind, x, y, vx, vy, life, maxLife: life, size, color, rot: world.rng() * 6.28, spin: (world.rng() - 0.5) * 6 });
}

function burstFeathers(world, x, y) {
  const colors = ['#c0392b', '#e67e22', '#f1c40f', '#7b4b2a', '#f9e79f'];
  for (let i = 0; i < 14; i += 1) {
    const a = world.rng() * Math.PI * 2;
    const sp = 60 + world.rng() * 160;
    spawnParticle(world, 'feather', x, y - 20, Math.cos(a) * sp, Math.sin(a) * sp - 120, 0.9 + world.rng() * 0.5, 5 + world.rng() * 5, colors[i % colors.length]);
  }
}

function sparkle(world, x, y) {
  for (let i = 0; i < 6; i += 1) {
    const a = world.rng() * Math.PI * 2;
    spawnParticle(world, 'spark', x, y, Math.cos(a) * 50, Math.sin(a) * 50, 0.45, 3 + world.rng() * 3, '#ffe45e');
  }
}

function goldBurst(world, x, y) {
  for (let i = 0; i < 12; i += 1) {
    const a = world.rng() * Math.PI * 2;
    spawnParticle(world, 'spark', x, y, Math.cos(a) * 90, Math.sin(a) * 90, 0.7, 4 + world.rng() * 4, '#ffd700');
  }
}

function dustPuff(world, x, y, n) {
  for (let i = 0; i < (n || 5); i += 1) {
    spawnParticle(world, 'dust', x + (world.rng() - 0.5) * 36, y - 2, (world.rng() - 0.5) * 40, -14 - world.rng() * 22, 0.6 + world.rng() * 0.4, 4 + world.rng() * 5, 'rgba(214,186,150,0.55)');
  }
}

// A dash kicks a little puff of golden feathers off the turkey's tail.
function dashPuff(world, t) {
  for (let i = 0; i < 4; i += 1) {
    spawnParticle(world, 'feather', t.x + t.width / 2 - t.facing * 20, t.y + t.height - 12, -t.facing * (40 + world.rng() * 80), -40 - world.rng() * 60, 0.7, 4 + world.rng() * 3, ['#f1c40f', '#e67e22', '#c0392b'][i % 3]);
  }
}

function updateParticles(world, dt) {
  for (let i = world.particles.length - 1; i >= 0; i -= 1) {
    const p = world.particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      world.particles[i] = world.particles[world.particles.length - 1];
      world.particles.pop();
      continue;
    }
    if (p.kind === 'feather') p.vy += 420 * dt;
    if (p.kind === 'leaf') { p.vy += 26 * dt; p.vx += Math.sin(world.time * 3 + p.rot) * 14 * dt; }
    if (p.kind === 'dust') p.vy -= 6 * dt;
    // Steam rises and swells; fireflies wander and pulse; butterflies
    // flap along in a lazy sine, wings beating with the clock.
    if (p.kind === 'steam') { p.vy -= 30 * dt; p.vx += Math.sin(world.time * 2 + p.rot) * 8 * dt; p.size += 14 * dt; }
    if (p.kind === 'firefly') { p.vx = Math.sin(world.time * 1.7 + p.rot * 3) * 26; p.vy = Math.cos(world.time * 1.3 + p.rot * 2) * 16; }
    if (p.kind === 'butterfly') { p.vx = 34 + Math.sin(world.time * 2 + p.rot) * 20; p.vy = Math.sin(world.time * 3 + p.rot) * 18; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.spin * dt;
  }
}

function comboMultiplier(world) {
  return 1 + Math.min(Math.max(world.combo - 1, 0), 8) * SCORE.comboStep;
}

// The real multiplier: the combo chain, doubled during a GOLD RUSH.
function scoreMult(world) {
  const mult = comboMultiplier(world);
  return world.state.turkey.goldRushTime > 0 ? mult * 2 : mult;
}

// Floating score text: rises off a spot and fades in about a second.
function spawnFloater(world, x, y, label, color) {
  if (world.floaters.length >= 24) world.floaters.shift();
  world.floaters.push({ x, y, label, color: color || '#ffd166', life: 1.1, maxLife: 1.1 });
}

function updateFloaters(world, dt) {
  for (let i = world.floaters.length - 1; i >= 0; i -= 1) {
    const fl = world.floaters[i];
    fl.life -= dt;
    fl.y -= 42 * dt;
    if (fl.life <= 0) world.floaters.splice(i, 1);
  }
}

function hurtTurkey(world, events) {
  const t = world.state.turkey;
  // A golden feather makes the turkey untouchable: blades bounce off.
  if (t.goldTime > 0) {
    sparkle(world, t.x + t.width / 2, t.y + t.height / 2);
    return events;
  }
  // A pumpkin-pie shield eats the hit instead of a life.
  if (t.shield) {
    t.shield = false;
    t.invuln = 1.5;
    world.shake = 6;
    world.message = 'Shield saved you!';
    world.messageTime = 1.6;
    burstFeathers(world, t.x + t.width / 2, t.y + t.height / 2);
    return events | EVENT_HURT;
  }
  if (t.invuln > 0) return events;
  t.invuln = 2;
  t.vy = -320;
  t.onGround = false;
  world.state.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.shake = 9;
  burstFeathers(world, t.x + t.width / 2, t.y + t.height / 2);
  world.message = 'OUCH! A life lost!';
  world.messageTime = 1.6;
  if (world.state.lives <= 0) {
    world.state.over = true;
    world.state.outcome = 'caught';
    return events | EVENT_HURT | EVENT_OVER;
  }
  return events | EVENT_HURT;
}

function catchTurkey(world, events) {
  const t = world.state.turkey;
  const f = world.state.farmer;
  // A golden turkey cannot be grabbed: the farmer bounces off the glow.
  if (t.goldTime > 0) {
    f.x = t.x - 160 * f.facing;
    f.mode = FARMER_SEARCH;
    f.searchTimer = 2;
    world.message = 'Too shiny to grab!';
    world.messageTime = 1.4;
    return events;
  }
  // A pumpkin-pie shield eats the grab instead of a life.
  if (t.shield) {
    t.shield = false;
    t.invuln = 1.5;
    world.shake = 6;
    world.message = 'Shield saved you!';
    world.messageTime = 1.6;
    t.x = Math.max(20, t.x - 120);
    return events | EVENT_HURT;
  }
  if (t.invuln > 0) return events;
  t.invuln = 2;
  world.state.lives -= 1;
  world.shake = 9;
  burstFeathers(world, t.x + t.width / 2, t.y + t.height / 2);
  world.message = 'CAUGHT by the farmer!';
  world.messageTime = 1.8;
  if (world.state.lives <= 0) {
    world.state.over = true;
    world.state.outcome = 'caught';
    return events | EVENT_HURT | EVENT_OVER;
  }
  // Caught but alive: the turkey wriggles free and sprints back to its
  // checkpoint while the farmer gloats for a moment. The farmer's
  // patrol restarts well ahead, so the turkey gets breathing room.
  t.x = t.checkpoint;
  t.y = GROUND_Y - t.height;
  t.vx = 0;
  t.vy = 0;
  f.mode = FARMER_PATROL;
  f.x = t.checkpoint + 800;
  f.patrolMin = t.checkpoint + 500;
  f.patrolMax = t.checkpoint + 1100;
  return events | EVENT_HURT;
}

// --- The garden dog ------------------------------------------------------
// Patrols its kennel; barks and chases when the turkey comes close,
// gives up after a few seconds of losing the scent, and trots home
// once the turkey has left the garden.
function updateDog(world, dt, audio) {
  const dog = world.dog;
  const t = world.state.turkey;
  const inGarden = world.state.stage === 2;
  const tcx = t.x + t.width / 2;
  const dcx = dog.x + dog.width / 2;
  const dist = Math.abs(tcx - dcx);
  const canSee = inGarden && !t.hidden && dist < DOG.sightRange;
  if (dog.mode === 'patrol') {
    const targetVx = dog.facing * DOG.patrolSpeed;
    dog.vx += Math.max(-DOG.accel * dt, Math.min(DOG.accel * dt, targetVx - dog.vx));
    dog.x += dog.vx * dt;
    if (dog.x < dog.patrolMin) { dog.x = dog.patrolMin; dog.facing = 1; }
    if (dog.x > dog.patrolMax) { dog.x = dog.patrolMax; dog.facing = -1; }
    if (canSee) {
      dog.mode = 'chase';
      dog.loseTimer = 0;
      if (audio && !dog.barked) {
        dog.barked = true;
        audio.bark();
      }
      world.message = 'The dog is after you!';
      world.messageTime = 1.6;
    }
  } else if (dog.mode === 'chase') {
    dog.facing = tcx > dcx ? 1 : -1;
    const targetVx = dog.facing * DOG.chaseSpeed;
    dog.vx += Math.max(-DOG.accel * dt, Math.min(DOG.accel * dt, targetVx - dog.vx));
    dog.x += dog.vx * dt;
    if (!canSee) {
      dog.loseTimer += dt;
      if (dog.loseTimer > DOG.giveUpTime) {
        dog.mode = 'return';
        dog.barked = false;
      }
    } else {
      dog.loseTimer = 0;
    }
    if (!inGarden) dog.mode = 'return';
    if (Math.abs(dog.vx) > 40) {
      dog.stepTimer -= dt;
      if (dog.stepTimer <= 0) {
        dog.stepTimer = 0.3;
        if (audio) audio.step();
      }
    }
  } else if (dog.mode === 'return') {
    const home = (dog.patrolMin + dog.patrolMax) / 2;
    const dir = home > dog.x ? 1 : -1;
    dog.facing = dir;
    const targetVx = dir * DOG.patrolSpeed;
    dog.vx += Math.max(-DOG.accel * dt, Math.min(DOG.accel * dt, targetVx - dog.vx));
    dog.x += dog.vx * dt;
    if (Math.abs(home - dog.x) < 24) dog.mode = 'patrol';
  }
  dog.x = Math.max(20, Math.min(LEVEL_LENGTH - 80, dog.x));
}

export function stepWorld(world, dt, input, audio) {
  const s = world.state;
  const t = s.turkey;
  const f = s.farmer;
  let events = EVENT_NONE;
  world.time += dt;
  if (world.messageTime > 0) world.messageTime -= dt;
  if (f.spottedFlash > 0) f.spottedFlash -= dt;
  if (t.invuln > 0) t.invuln -= dt;
  if (t.dashCooldown > 0) t.dashCooldown -= dt;
  if (t.goldTime > 0) t.goldTime -= dt;
  if (t.pepperTime > 0) t.pepperTime -= dt;
  if (t.magnetTime > 0) t.magnetTime -= dt;
  if (t.goldRushTime > 0) t.goldRushTime -= dt;
  if (t.startled > 0) t.startled -= dt;
  // Blinking: the eye shuts for a blink every few seconds.
  t.blinkT -= dt;
  if (t.blinkT <= 0) {
    t.blink = 0.12;
    t.blinkT = 2 + world.rng() * 2.5;
  }
  if (t.blink > 0) t.blink -= dt;

  // --- Turkey movement: smooth accel/decel, never a snap ---------------
  const move = input.moveAxis();
  t.crouch = input.crouching() && t.onGround;
  t.hidden = turkeyHidden(world);
  let targetSpeed = TURKEY.walkSpeed;
  // Gravy slows the turkey to a wade while it stands in a puddle.
  let inGravy = false;
  for (const puddle of world.level.puddles) {
    if (t.onGround && t.x + t.width > puddle.x && t.x < puddle.x + puddle.width) {
      inGravy = true;
      break;
    }
  }
  if (inGravy) {
    targetSpeed *= 0.55;
    if (world.rng() < 0.12) {
      spawnParticle(world, 'dust', t.x + t.width / 2 + (world.rng() - 0.5) * 40, GROUND_Y - 4, (world.rng() - 0.5) * 30, -20 - world.rng() * 20, 0.5, 4, 'rgba(120,72,30,0.6)');
    }
  }
  // Pepper shoes: super speed while the spice lasts.
  if (t.pepperTime > 0) {
    targetSpeed *= POWERUPS.pepperMultiplier;
    if (world.rng() < 0.3) {
      spawnParticle(world, 'line', t.x + t.width / 2 - t.facing * 30, t.y + 14 + world.rng() * 30, -t.facing * 320, 0, 0.2, 2, 'rgba(255,80,60,0.7)');
    }
  }
  // A startled turkey stumbles at half speed until it shakes it off.
  if (t.startled > 0) targetSpeed *= 0.5;
  if (t.dashTime > 0) {
    t.dashTime -= dt;
    targetSpeed = TURKEY.dashSpeed;
    // Dash speed lines: a streak left behind every step while dashing.
    spawnParticle(world, 'line', t.x + t.width / 2 - t.facing * 30, t.y + 14 + world.rng() * 30, -t.facing * 260, 0, 0.22, 2, 'rgba(255,240,200,0.7)');
  } else if (t.crouch) {
    targetSpeed = 0;
  }
  const targetVx = move * targetSpeed;
  const rate = t.onGround ? (targetVx === 0 || Math.sign(targetVx) !== Math.sign(t.vx) ? TURKEY.decel : TURKEY.accel) : TURKEY.airAccel;
  if (t.vx < targetVx) t.vx = Math.min(targetVx, t.vx + rate * dt);
  else if (t.vx > targetVx) t.vx = Math.max(targetVx, t.vx - rate * dt);
  if (move !== 0) t.facing = move;
  t.x += t.vx * dt;
  // The sprint meter refills while the turkey runs on the ground.
  if (t.onGround && move !== 0 && t.dashTime <= 0) {
    t.sprint = Math.min(SPRINT.max, t.sprint + SPRINT.regenPerSecond * dt);
  }
  t.x = Math.max(20, Math.min(LEVEL_LENGTH - 60, t.x));
  // Forward lean grows with speed, eased so the body never snaps.
  const leanTarget = Math.max(-0.14, Math.min(0.14, t.vx * 0.00045));
  t.lean += (leanTarget - t.lean) * Math.min(1, dt * 8);
  // Squash-and-stretch eases back to rest.
  t.squashX += (1 - t.squashX) * Math.min(1, dt * 9);
  t.squashY += (1 - t.squashY) * Math.min(1, dt * 9);

  const wasAirborne = !t.onGround;
  const fallSpeed = t.vy;
  if (!t.onGround) t.airTime += dt;

  if (input.jumpPressed()) {
    if (t.onGround) {
      t.vy = -TURKEY.jumpSpeed;
      t.onGround = false;
      t.squashY = 1.18;
      t.squashX = 0.86;
      if (audio) audio.jump();
      if (audio) audio.flap();
    } else if (t.dashCooldown <= 0 && t.dashTime <= 0 && t.sprint >= SPRINT.dashCost) {
      // Air dash: Space in mid-air gives a burst of speed.
      t.dashTime = TURKEY.dashTime;
      t.dashCooldown = TURKEY.dashCooldown;
      t.sprint -= SPRINT.dashCost;
      if (audio) audio.dash();
      dashPuff(world, t);
    }
  }
  if (input.dashPressed() && t.dashCooldown <= 0 && t.dashTime <= 0 && t.sprint >= SPRINT.dashCost) {
    t.dashTime = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
    t.sprint -= SPRINT.dashCost;
    if (audio) audio.dash();
    dashPuff(world, t);
  }
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y + t.height >= GROUND_Y) {
    t.y = GROUND_Y - t.height;
    if (wasAirborne && fallSpeed > 300) {
      // A weighty landing: squash, dust, and a tiny shake for hard falls.
      t.squashY = 0.78;
      t.squashX = 1.22;
      dustPuff(world, t.x + t.width / 2, GROUND_Y, fallSpeed > 700 ? 8 : 5);
      if (fallSpeed > 800) world.shake = Math.max(world.shake, 3);
    }
    t.vy = 0;
    t.onGround = true;
    t.airTime = 0;
  }
  if (t.onGround && Math.abs(t.vx) > 20) {
    t.stepTimer -= dt;
    if (t.stepTimer <= 0) {
      t.stepTimer = 0.34;
      if (audio) audio.step();
    }
  }

  // --- Stage gates: each door opens after 5 corn in that stage --------
  // The gate stands at the end of the stage; a turkey short on corn is
  // stopped gently and told how many more cobs the door wants.
  const gateX = STAGES[s.stage].to - 60;
  if (s.stage < STAGES.length - 1 && t.x + t.width > gateX && world.stageCorn[s.stage] < OBJECTIVE_CORN && t.x < gateX + 40) {
    t.x = gateX - t.width;
    t.vx = Math.min(t.vx, 0);
    if (world.messageTime <= 0) {
      world.message = `The door wants ${OBJECTIVE_CORN} corn! (${world.stageCorn[s.stage]}/${OBJECTIVE_CORN})`;
      world.messageTime = 1.8;
    }
  }

  // Stage + checkpoint + distance.
  s.stage = stageIndexAt(t.x);
  s.distance = Math.max(s.distance, Math.floor(t.x / PX_PER_METRE));
  const stageStart = STAGES[s.stage].from + 130;
  if (t.x > stageStart + 200) t.checkpoint = stageStart;
  // A short intro banner slides in whenever a new stage begins.
  if (world.prevStage !== s.stage) {
    world.prevStage = s.stage;
    world.stageBanner = { label: STAGES[s.stage].label, hint: STAGES[s.stage].hint, obj: `Collect ${OBJECTIVE_CORN} corn to open the door`, time: 2.4 };
  }
  if (world.stageBanner) {
    world.stageBanner.time -= dt;
    if (world.stageBanner.time <= 0) world.stageBanner = null;
  }
  // Combo clock: pickups within 4s of each other keep the chain alive.
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 22);
  updateParticles(world, dt);
  // Ambient life: drifting autumn leaves outdoors, floating dust motes
  // in the barn, kitchen and dining room, so the air itself feels alive.
  if (s.stage === 0 || s.stage === 2 || s.stage === 5) {
    world.leafTimer -= dt;
    if (world.leafTimer <= 0) {
      world.leafTimer = 0.45 + world.rng() * 0.4;
      spawnParticle(world, 'leaf', t.x + range(world.rng, -100, 900), -10 + world.rng() * 60, -30 - world.rng() * 30, 34 + world.rng() * 26, 4, 5 + world.rng() * 4, ['#e67e22', '#c0392b', '#f1c40f'][Math.floor(world.rng() * 3)]);
    }
  } else {
    world.dustTimer -= dt;
    if (world.dustTimer <= 0) {
      world.dustTimer = 0.3 + world.rng() * 0.3;
      spawnParticle(world, 'dust', t.x + range(world.rng, -80, 700), range(world.rng, 300, 560), -6 - world.rng() * 8, -4 - world.rng() * 6, 3.2, 2 + world.rng() * 2, 'rgba(255,228,170,0.35)');
    }
  }
  // Kitchen steam: wisps curling off every hot oven and pan.
  if (s.stage === 3) {
    world.steamTimer -= dt;
    if (world.steamTimer <= 0) {
      world.steamTimer = 0.28 + world.rng() * 0.25;
      const hot = [];
      for (const oven of world.level.ovens) if (oven.hot) hot.push(oven.x + oven.width / 2);
      for (const pan of world.level.pans) if (pan.hot) hot.push(pan.x + pan.width / 2);
      if (hot.length) {
        const sx = hot[Math.floor(world.rng() * hot.length)] + (world.rng() - 0.5) * 60;
        spawnParticle(world, 'steam', sx, GROUND_Y - 130 - world.rng() * 40, (world.rng() - 0.5) * 12, -34 - world.rng() * 20, 1.6 + world.rng() * 0.6, 7 + world.rng() * 5, 'rgba(255,250,240,0.5)');
      }
    }
  }
  // Back-door fireflies: slow green-gold sparks over the night yard.
  if (s.stage === 5) {
    world.fireflyTimer -= dt;
    if (world.fireflyTimer <= 0) {
      world.fireflyTimer = 0.5 + world.rng() * 0.5;
      spawnParticle(world, 'firefly', t.x + range(world.rng, -100, 900), range(world.rng, 340, 560), 0, 0, 5, 3 + world.rng() * 2, '#beff78');
    }
  }
  // Garden butterflies: two of them, drifting over the flower beds.
  if (s.stage === 2) {
    world.butterflyTimer -= dt;
    if (world.butterflyTimer <= 0) {
      world.butterflyTimer = 2.2 + world.rng() * 1.5;
      const wing = ['#f1c40f', '#e67e22', '#af7ac5'][Math.floor(world.rng() * 3)];
      spawnParticle(world, 'butterfly', t.x + range(world.rng, 100, 800), range(world.rng, 300, 460), 0, 0, 9, 7, wing);
    }
  }
  updateFloaters(world, dt);

  // --- The final chase: at the back door he teleports in behind you ----
  if (!world.finalChase && t.x >= STAGES[5].from) {
    world.finalChase = true;
    world.alert = ALERT.chaseAt;
    f.x = Math.max(20, t.x - 320);
    f.y = GROUND_Y - f.height;
    f.mode = FARMER_CHASE;
    f.loseTimer = 0;
    f.windup = 0;
    world.throwTimer = 1.5;
    world.message = 'RUN! He is right behind you!';
    world.messageTime = 2.2;
    world.shake = 10;
    events |= EVENT_SPOTTED;
    if (audio) audio.alarm();
  }

  // --- Collectibles: combo scoring -------------------------------------
  for (const cob of world.level.corn) {
    // A corn magnet pulls nearby cobs toward the turkey.
    if (t.magnetTime > 0 && !cob.taken) {
      const dx = t.x + t.width / 2 - cob.x;
      const dy = t.y + t.height / 2 - cob.y;
      const d = Math.hypot(dx, dy);
      if (d < POWERUPS.magnetRange && d > 4) {
        cob.x += (dx / d) * 420 * dt;
        cob.y += (dy / d) * 420 * dt;
      }
    }
    if (!cob.taken && Math.abs(t.x + t.width / 2 - cob.x) < 44 && Math.abs(t.y + t.height / 2 - cob.y) < 56) {
      cob.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      world.stageCorn[s.stage] += 1;
      t.sprint = Math.min(SPRINT.max, t.sprint + SPRINT.cornBonus);
      s.score += Math.round(SCORE.corn * scoreMult(world));
      spawnFloater(world, cob.x, cob.y - 24, `+${Math.round(SCORE.corn * scoreMult(world))}`, '#ffd166');
      sparkle(world, cob.x, cob.y);
      events |= EVENT_COLLECT;
      if (audio) audio.collect();
    }
  }
  for (const feather of world.level.feathers) {
    if (!feather.taken && Math.abs(t.x + t.width / 2 - feather.x) < 46 && Math.abs(t.y + t.height / 2 - feather.y) < 58) {
      feather.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.feather * scoreMult(world));
      spawnFloater(world, feather.x, feather.y - 24, `+${Math.round(SCORE.feather * scoreMult(world))}`, '#f9e79f');
      sparkle(world, feather.x, feather.y);
      events |= EVENT_COLLECT;
      if (audio) audio.feather();
    }
  }
  // Pumpkin pie: a shield that eats the next hit. Only one at a time.
  for (const pie of world.level.pies) {
    if (!pie.taken && Math.abs(t.x + t.width / 2 - pie.x) < 46 && Math.abs(t.y + t.height / 2 - pie.y) < 58) {
      pie.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.pie * scoreMult(world));
      spawnFloater(world, pie.x, pie.y - 24, `+${Math.round(SCORE.pie * scoreMult(world))}`, '#ffd166');
      if (!t.shield) {
        t.shield = true;
        world.message = 'Pumpkin pie! Shield up!';
      } else {
        world.message = 'Pumpkin pie! +50';
      }
      world.messageTime = 1.6;
      sparkle(world, pie.x, pie.y);
      events |= EVENT_COLLECT;
      if (audio) audio.pie();
    }
  }
  // Golden feather: three seconds of pure invincibility, glowing gold.
  for (const gf of world.level.goldFeathers) {
    if (!gf.taken && Math.abs(t.x + t.width / 2 - gf.x) < 46 && Math.abs(t.y + t.height / 2 - gf.y) < 58) {
      gf.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.goldFeather * scoreMult(world));
      spawnFloater(world, gf.x, gf.y - 24, `+${Math.round(SCORE.goldFeather * scoreMult(world))}`, '#ffd700');
      t.goldTime = POWERUPS.goldInvuln;
      t.invuln = Math.max(t.invuln, POWERUPS.goldInvuln);
      world.message = 'Golden feather! INVINCIBLE!';
      world.messageTime = 1.8;
      goldBurst(world, gf.x, gf.y);
      events |= EVENT_COLLECT;
      if (audio) audio.gold();
    }
  }
  // Pepper shoes: super speed for six seconds — run like the wind.
  for (const ps of world.level.pepperShoes) {
    if (!ps.taken && Math.abs(t.x + t.width / 2 - ps.x) < 46 && Math.abs(t.y + t.height / 2 - ps.y) < 58) {
      ps.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.pepper * scoreMult(world));
      spawnFloater(world, ps.x, ps.y - 24, `+${Math.round(SCORE.pepper * scoreMult(world))}`, '#ff6b4a');
      t.pepperTime = POWERUPS.pepperSpeed;
      world.message = 'Pepper shoes! SUPER SPEED!';
      world.messageTime = 1.8;
      sparkle(world, ps.x, ps.y);
      events |= EVENT_COLLECT;
      if (audio) audio.pepper();
    }
  }
  // Corn magnet: every cob nearby flies to the turkey for eight seconds.
  for (const mg of world.level.magnets) {
    if (!mg.taken && Math.abs(t.x + t.width / 2 - mg.x) < 46 && Math.abs(t.y + t.height / 2 - mg.y) < 58) {
      mg.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.magnet * scoreMult(world));
      spawnFloater(world, mg.x, mg.y - 24, `+${Math.round(SCORE.magnet * scoreMult(world))}`, '#ff8a7a');
      t.magnetTime = POWERUPS.magnetTime;
      world.message = 'Corn magnet! Cobs fly to you!';
      world.messageTime = 1.8;
      sparkle(world, mg.x, mg.y);
      events |= EVENT_COLLECT;
      if (audio) audio.magnet();
    }
  }
  // Extra heart: a life back, up to the full three.
  for (const heart of world.level.hearts) {
    if (!heart.taken && Math.abs(t.x + t.width / 2 - heart.x) < 46 && Math.abs(t.y + t.height / 2 - heart.y) < 58) {
      heart.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      if (s.lives < 3) {
        s.lives += 1;
        world.message = 'Extra heart! +1 life!';
      } else {
        s.score += 100;
        world.message = 'Extra heart! +100';
        spawnFloater(world, heart.x, heart.y - 24, '+100', '#e74c3c');
      }
      world.messageTime = 1.8;
      sparkle(world, heart.x, heart.y);
      events |= EVENT_COLLECT;
      if (audio) audio.heart();
    }
  }
  // Golden corn: a GOLD RUSH — every point doubles for six seconds.
  for (const gc of world.level.goldCorn) {
    if (!gc.taken && Math.abs(t.x + t.width / 2 - gc.x) < 46 && Math.abs(t.y + t.height / 2 - gc.y) < 58) {
      gc.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.goldCorn * scoreMult(world));
      spawnFloater(world, gc.x, gc.y - 24, `+${Math.round(SCORE.goldCorn * scoreMult(world))}`, '#ffd700');
      t.goldRushTime = POWERUPS.goldRushTime;
      world.message = 'GOLD RUSH! Score x2 for 6s!';
      world.messageTime = 1.8;
      goldBurst(world, gc.x, gc.y);
      events |= EVENT_COLLECT;
      if (audio) audio.gold();
    }
  }
  // Pocket watch: the whole world crawls at 45% speed for 3 seconds.
  for (const watch of world.level.watches) {
    if (!watch.taken && Math.abs(t.x + t.width / 2 - watch.x) < 46 && Math.abs(t.y + t.height / 2 - watch.y) < 58) {
      watch.taken = true;
      world.combo += 1;
      world.comboTimer = 4;
      s.score += Math.round(SCORE.watch * scoreMult(world));
      spawnFloater(world, watch.x, watch.y - 24, `+${Math.round(SCORE.watch * scoreMult(world))}`, '#7ee0ff');
      world.slowmo = POWERUPS.slowmoTime;
      world.slowmoFactor = 0.45;
      world.message = 'Pocket watch! Time slows!';
      world.messageTime = 1.8;
      sparkle(world, watch.x, watch.y);
      events |= EVENT_COLLECT;
      if (audio) audio.slowmo();
    }
  }

  // --- Hay fences: jump them -------------------------------------------
  for (const fence of world.level.fences) {
    const tcx = t.x + t.width / 2;
    if (t.invuln <= 0 && tcx > fence.x - 4 && tcx < fence.x + fence.width + 4 &&
        t.y + t.height > GROUND_Y - 6) {
      events = hurtTurkey(world, events);
      t.x -= 60 * t.facing;
      if (audio) audio.hurt();
      break;
    }
  }

  // --- Stuck knives: jump them -----------------------------------------
  // Forgiving by design: the blade is thin, so only the turkey's
  // centre counts, and only while its feet are on the ground (bottom
  // below 606). A jump clears it whenever it is timed at all — the
  // blade punishes walking into it, not a slightly early jump.
  for (const knife of world.level.stuckKnives) {
    const tcx = t.x + t.width / 2;
    if (t.invuln <= 0 && tcx > knife.x - 4 && tcx < knife.x + knife.width + 4 &&
        t.y + t.height > GROUND_Y - 6) {
      events = hurtTurkey(world, events);
      t.x -= 60 * t.facing;
      if (audio) audio.hurt();
      break;
    }
  }

  // --- Mousetraps: they click open, then snap half a second later ------
  for (const trap of world.level.traps) {
    const tcx = t.x + t.width / 2;
    if (trap.state === 'armed' && t.onGround && Math.abs(tcx - trap.x) < 70) {
      trap.state = 'warn';
      trap.warn = TRAP_WARN;
      if (audio) audio.warn();
    } else if (trap.state === 'warn') {
      trap.warn -= dt;
      if (trap.warn <= 0) {
        trap.state = 'snapped';
        if (t.invuln <= 0 && t.onGround && Math.abs(tcx - trap.x) < 55) {
          events = hurtTurkey(world, events);
          if (audio) audio.snap();
        } else if (audio) {
          audio.snap();
        }
      }
    }
  }

  // --- Scarecrows: a flapping BOO that startles the turkey -------------
  for (const sc of world.level.scarecrows) {
    if (sc.cooldown > 0) sc.cooldown -= dt;
    if (sc.boo > 0) sc.boo -= dt;
    const tcx = t.x + t.width / 2;
    if (sc.cooldown <= 0 && t.onGround && Math.abs(tcx - sc.x) < 90) {
      sc.cooldown = 6;
      sc.boo = 1.2;
      t.startled = 1.2;
      world.alert = Math.min(100, world.alert + 25);
      world.message = 'The scarecrow startles you!';
      world.messageTime = 1.6;
      if (audio) audio.boo();
    }
  }

  // --- Swinging pans: a slow pendulum from the beams -------------------
  for (const sp of world.level.swingPans) {
    sp.angle = Math.sin(world.time * 1.4 + sp.phase) * 0.45;
    sp.headX = sp.x + Math.sin(sp.angle) * sp.len;
    sp.headY = sp.pivotY + Math.cos(sp.angle) * sp.len;
    const tcx = t.x + t.width / 2;
    const tcy = t.y + t.height / 2;
    if (t.invuln <= 0 && Math.abs(sp.headX - tcx) < 34 && Math.abs(sp.headY - tcy) < 44) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
    }
  }

  // --- Ovens: flames cycle on and off ----------------------------------
  const stage = STAGES[s.stage];
  let ovenHot = false;
  for (const oven of world.level.ovens) {
    oven.cycle += dt;
    const period = 3.0;
    oven.hot = (oven.cycle % period) < 1.25;
    if (oven.hot && t.x + t.width > oven.x && t.x < oven.x + oven.width && t.y + t.height > GROUND_Y - 120) {
      ovenHot = true;
      if (t.invuln <= 0) {
        events = hurtTurkey(world, events);
        if (audio) audio.hurt();
      }
    }
  }
  if (audio) {
    if (ovenHot && s.stage === 3) audio.hissStart();
    else audio.hissStop();
  }

  // --- Hot pans: smaller than ovens, same cycling heat -----------------
  for (const pan of world.level.pans) {
    pan.cycle += dt;
    const period = 2.6;
    pan.hot = (pan.cycle % period) < 1.0;
    if (pan.hot && t.x + t.width > pan.x && t.x < pan.x + pan.width && t.y + t.height > GROUND_Y - 40) {
      if (t.invuln <= 0) {
        events = hurtTurkey(world, events);
        if (audio) audio.hurt();
      }
    }
  }

  // --- Falling pots: the kitchen ceiling drops cookware ----------------
  // A pot hangs in the air, whistling, for half a second — the
  // telegraph — then drops. On the floor it clatters and sits as a
  // solid obstacle for a moment before it is cleared away.
  if (s.stage === 3) {
    world.potTimer -= dt;
    if (world.potTimer <= 0) {
      world.potTimer = POT.spawnEvery + world.rng() * 1.2;
      let px = t.x + range(world.rng, -100, 380);
      const tcx = t.x + t.width / 2;
      if (Math.abs(px - tcx) < 70) px = tcx + (px >= tcx ? 130 : -130);
      for (const stuck of world.level.stuckKnives) {
        if (Math.abs(px - stuck.x) < 130) px = stuck.x + (px >= stuck.x ? 190 : -190);
      }
      px = Math.max(100, Math.min(LEVEL_LENGTH - 100, px));
      world.pots.push({ x: px, y: 60, vy: 0, warn: POT.warn, landed: false, life: 0 });
      if (audio) audio.warn();
    }
  }
  for (let i = world.pots.length - 1; i >= 0; i -= 1) {
    const pot = world.pots[i];
    if (pot.warn > 0) {
      pot.warn -= dt;
      pot.y = 60 + Math.sin(world.time * 14) * 4;
    } else if (!pot.landed) {
      pot.y += POT.fallSpeed * dt;
      if (pot.y >= GROUND_Y - 34) {
        pot.y = GROUND_Y - 34;
        pot.landed = true;
        pot.life = POT.stayTime;
        world.shake = Math.max(world.shake, 2);
        dustPuff(world, pot.x, GROUND_Y, 5);
        if (audio) audio.clatter();
      }
    } else {
      pot.life -= dt;
      if (pot.life <= 0) {
        world.pots.splice(i, 1);
        continue;
      }
      // A landed pot is a solid obstacle: walk into it and it hurts.
      const tcx = t.x + t.width / 2;
      if (t.invuln <= 0 && Math.abs(pot.x - tcx) < 44 && t.y + t.height > GROUND_Y - 40) {
        events = hurtTurkey(world, events);
        if (audio) audio.hurt();
        goldBurst(world, pot.x, GROUND_Y - 20);
        world.pots.splice(i, 1);
      }
    }
  }

  // --- Rolling pins: they roll in from ahead in the dining room -------
  // They roll along the floor, so jumping clean over one is the dodge;
  // they always announce themselves with a rumble and a dust puff.
  if (s.stage === 4) {
    world.pinTimer -= dt;
    if (world.pinTimer <= 0) {
      world.pinTimer = 2.2 + world.rng() * 1.2;
      world.pins.push({ x: t.x + 950, vx: -190 - s.stage * 8, rot: 0 });
      dustPuff(world, t.x + 900, GROUND_Y, 6);
      if (audio) audio.warn();
    }
  }
  for (let i = world.pins.length - 1; i >= 0; i -= 1) {
    const pin = world.pins[i];
    pin.x += pin.vx * dt;
    pin.rot += pin.vx * dt * 0.02;
    if (pin.x < t.x - 800 || pin.x > LEVEL_LENGTH) {
      world.pins.splice(i, 1);
      continue;
    }
    const tcx = t.x + t.width / 2;
    if (t.invuln <= 0 && Math.abs(pin.x - tcx) < 42 && t.y + t.height > GROUND_Y - 30) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
      world.pins.splice(i, 1);
    }
  }

  // --- Rolling barrels: they roll in from ahead in the barn and garden -
  if (s.stage === 1 || s.stage === 2) {
    world.barrelTimer -= dt;
    if (world.barrelTimer <= 0) {
      world.barrelTimer = 3.5 + world.rng() * 1.5;
      world.barrels.push({ x: t.x + 950, vx: -170, rot: 0 });
      dustPuff(world, t.x + 900, GROUND_Y, 6);
      if (audio) audio.warn();
    }
  }
  for (let i = world.barrels.length - 1; i >= 0; i -= 1) {
    const barrel = world.barrels[i];
    barrel.x += barrel.vx * dt;
    barrel.rot += barrel.vx * dt * 0.02;
    if (barrel.x < t.x - 800 || barrel.x > LEVEL_LENGTH) {
      world.barrels.splice(i, 1);
      continue;
    }
    const tcx = t.x + t.width / 2;
    if (t.invuln <= 0 && Math.abs(barrel.x - tcx) < 46 && t.y + t.height > GROUND_Y - 34) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
      world.barrels.splice(i, 1);
    }
  }

  // --- The garden dog ----------------------------------------------------
  // Patrols its kennel; barks and chases when the turkey comes close,
  // gives up after a few seconds of losing the scent.
  updateDog(world, dt, audio, events);
  {
    const dog = world.dog;
    const tcx = t.x + t.width / 2;
    const dcx = dog.x + dog.width / 2;
    if (dog.mode === 'chase' && t.invuln <= 0 && Math.abs(tcx - dcx) < 48 && GROUND_Y - (t.y + t.height) < 6) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
    }
  }

  // --- Falling knives: telegraphed, never a surprise -------------------
  world.knifeTimer -= dt;
  if (stage.knifeRate > 0 && world.knifeTimer <= 0) {
    world.knifeTimer = 1 / stage.knifeRate + world.rng() * 0.8;
    let kx = t.x + range(world.rng, -160, 420);
    // Never drop one dead-centre on the turkey's head: nudge the
    // target aside so a player watching the warning can always dodge.
    const tcx = t.x + t.width / 2;
    if (Math.abs(kx - tcx) < 70) kx = tcx + (kx >= tcx ? 130 : -130);
    // Keep the landing spot clear of stuck knives: a jump over one
    // must never land on a falling blade.
    for (const stuck of world.level.stuckKnives) {
      if (Math.abs(kx - stuck.x) < 130) kx = stuck.x + (kx >= stuck.x ? 190 : -190);
    }
    kx = Math.max(100, Math.min(LEVEL_LENGTH - 100, kx));
    world.knives.push({
      x: kx,
      y: -40,
      vy: 420 + stageIndexAt(t.x) * 60,
      kind: 'fall',
      rot: range(world.rng, -0.4, 0.4),
      thrown: false,
      // Telegraph: it hangs and whistles for KNIFE_WARN before falling.
      warn: KNIFE_WARN,
      minDist: 1e9,
      awarded: false,
    });
    if (audio) audio.warn();
  }
  for (let i = world.knives.length - 1; i >= 0; i -= 1) {
    const k = world.knives[i];
    const tcx = t.x + t.width / 2;
    const tcy = t.y + t.height / 2;
    if (k.warn > 0) {
      // Still telegraphing: hover at the top, wobbling, not falling.
      k.warn -= dt;
      k.y = -40 + Math.sin(world.time * 14) * 4;
    } else if (k.kind === 'fall') {
      k.y += k.vy * dt;
    } else {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.vy += 900 * dt;
    }
    // Closest the blade ever came: a near-miss is worth +5.
    const d = Math.hypot(k.x - tcx, k.y - tcy);
    if (d < k.minDist) k.minDist = d;
    const out = k.y > GROUND_Y || k.x < 0 || k.x > LEVEL_LENGTH;
    if (out) {
      if (!k.awarded && k.minDist < 95) {
        k.awarded = true;
        s.score += SCORE.nearMiss;
        spawnFloater(world, k.x, GROUND_Y - 120, '+5', '#ffd166');
        // A really close blade bends time: a sharp half-second of
        // slow motion, a bigger shake and a shout — the close call.
        if (k.minDist < 60) {
          world.slowmo = 0.4;
          world.slowmoFactor = 0.35;
          world.message = 'CLOSE CALL! +5';
          world.shake = Math.max(world.shake, 5);
          if (audio) audio.slowmo();
        } else {
          world.message = 'Close! +5';
          world.shake = Math.max(world.shake, 3);
          if (audio) audio.nearMiss();
        }
        world.messageTime = 1.2;
      }
      world.knives.splice(i, 1);
      continue;
    }
    if (t.invuln <= 0 && k.x > t.x - 6 && k.x < t.x + t.width + 6 && k.y > t.y - 10 && k.y < t.y + t.height) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
      world.knives.splice(i, 1);
    }
  }

  // --- Farmer AI + the alert meter --------------------------------------
  // Suspicion climbs while the turkey is in sight and falls while it
  // hides; the farmer only gives chase once the meter is full, so a
  // careful turkey can slip past him unseen.
  const sees = farmerSeesTurkey(world);
  if (sees) {
    world.alert = Math.min(ALERT.chaseAt, world.alert + ALERT.gainVisible * dt);
  } else {
    world.alert = Math.max(0, world.alert - ALERT.decay * dt);
  }
  const boost = STAGES[s.stage].farmerBoost;
  if (sees) {
    f.lastSeenX = t.x;
    f.loseTimer = 0;
    if (world.alert >= ALERT.chaseAt && f.mode !== FARMER_CHASE) {
      f.mode = FARMER_CHASE;
      f.spottedFlash = 1.2;
      // The red SPOTTED banner in the HUD carries the warning.
      events |= EVENT_SPOTTED;
      if (audio) audio.alarm();
      if (audio) audio.grunt();
    }
  } else if (f.mode === FARMER_CHASE) {
    f.loseTimer += dt;
    if (f.loseTimer > FARMER.loseSightTime) {
      f.mode = FARMER_SEARCH;
      f.searchTimer = 3;
    }
  }

  if (f.mode === FARMER_PATROL) {
    const targetVx = f.facing * FARMER.patrolSpeed;
    f.vx += Math.max(-FARMER.accel * dt, Math.min(FARMER.accel * dt, targetVx - f.vx));
    f.x += f.vx * dt;
    if (f.x < f.patrolMin) { f.x = f.patrolMin; f.facing = 1; }
    if (f.x > f.patrolMax) { f.x = f.patrolMax; f.facing = -1; }
    // Drift the patrol along behind the turkey so the chase stays close.
    if (t.x > f.patrolMax + 500) {
      f.patrolMin = t.x - 700;
      f.patrolMax = t.x + 100;
      f.x = Math.max(f.x, f.patrolMin);
    }
  } else if (f.mode === FARMER_CHASE) {
    // Cornering: near the back door the farmer blocks the exit instead
    // of trailing the turkey.
    let target = t.x;
    if (t.x > ESCAPE_X - 950) target = Math.min(t.x, ESCAPE_X - 140);
    const dir = target > f.x + f.width / 2 ? 1 : -1;
    f.facing = dir;
    // Knife wind-up: the farmer plants his feet, raises his arm and
    // the throw comes half a second later — always telegraphed.
    if (f.windup > 0) {
      f.windup -= dt;
      f.vx += (0 - f.vx) * Math.min(1, dt * 10);
      if (f.windup <= 0) {
        const dirThrow = t.x > f.x ? 1 : -1;
        world.knives.push({
          x: f.x + f.width / 2,
          y: GROUND_Y - 130,
          vx: dirThrow * 380,
          vy: -160,
          kind: 'thrown',
          rot: 0.7,
          thrown: true,
          warn: 0,
          minDist: 1e9,
          awarded: false,
        });
        if (audio) audio.knife();
      }
    } else if (f.bossWindup > 0) {
      // Boss wind-up: he plants his feet and glares red — 0.4s to
      // dash away before the sprint comes.
      f.bossWindup -= dt;
      f.vx += (0 - f.vx) * Math.min(1, dt * 10);
      f.spottedFlash = Math.max(f.spottedFlash, 0.1);
      if (f.bossWindup <= 0) {
        f.bossSprint = BOSS.sprintTime;
        if (audio) audio.bossRoar();
      }
    } else if (f.bossSprint > 0) {
      // Boss sprint: a 250 px/s lunge at the turkey — too fast to
      // outwalk, slow enough to out-dash. No knives while he runs.
      f.bossSprint -= dt;
      const targetVx = dir * BOSS.sprintSpeed;
      f.vx += Math.max(-FARMER.accel * 2 * dt, Math.min(FARMER.accel * 2 * dt, targetVx - f.vx));
      dustPuff(world, f.x + f.width / 2, GROUND_Y, 2);
      if (f.bossSprint <= 0) f.bossTimer = BOSS.every;
    } else {
      const targetVx = dir * (FARMER.chaseSpeed + boost);
      f.vx += Math.max(-FARMER.accel * dt, Math.min(FARMER.accel * dt, targetVx - f.vx));
      world.throwTimer -= dt;
      if (world.throwTimer <= 0 && Math.abs(t.x - f.x) < FARMER.throwRange && Math.abs(t.x - f.x) > 90) {
        world.throwTimer = FARMER.throwEvery;
        f.windup = FARMER.windup;
        if (audio) audio.warn();
      }
      // Boss sprint countdown: only at the back door, only while the
      // final chase is on.
      if (world.finalChase && s.stage === 5) {
        f.bossTimer -= dt;
        if (f.bossTimer <= 0) {
          f.bossWindup = BOSS.windup;
          if (!world.bossWarned) {
            world.bossWarned = true;
            world.message = 'He is SPRINTING — dash away!';
            world.messageTime = 1.8;
          }
          if (audio) audio.warn();
        }
      }
    }
    f.x += f.vx * dt;
    // Heavy farmer footsteps: a thud each stride while he runs.
    if (Math.abs(f.vx) > 40) {
      f.stepTimer -= dt;
      if (f.stepTimer <= 0) {
        f.stepTimer = 0.42;
        if (audio) audio.farmerStep();
        if (Math.abs(f.vx) > 120) dustPuff(world, f.x + f.width / 2, GROUND_Y, 2);
      }
    }
    // A jump over the farmer only counts as caught while the turkey is
    // on the ground: leaping clean over him is a fair escape, so a
    // turkey still in the air cannot be grabbed.
    const turkeyLow = GROUND_Y - (t.y + t.height) < 6;
    if (turkeyLow && Math.abs(t.x + t.width / 2 - (f.x + f.width / 2)) < 52) {
      events = catchTurkey(world, events);
      if (audio) audio.hurt();
    }
  } else if (f.mode === FARMER_SEARCH) {
    f.searchTimer -= dt;
    const dir = f.lastSeenX > f.x ? 1 : -1;
    f.facing = dir;
    if (Math.abs(f.lastSeenX - f.x) > 30) {
      const targetVx = dir * FARMER.searchSpeed;
      f.vx += Math.max(-FARMER.accel * dt, Math.min(FARMER.accel * dt, targetVx - f.vx));
      f.x += f.vx * dt;
    } else {
      f.vx = 0;
      f.facing = f.facing === 1 ? -1 : 1;
    }
    if (f.searchTimer <= 0) f.mode = FARMER_RETURN;
  } else if (f.mode === FARMER_RETURN) {
    const home = (f.patrolMin + f.patrolMax) / 2;
    const dir = home > f.x ? 1 : -1;
    f.facing = dir;
    const targetVx = dir * FARMER.patrolSpeed;
    f.vx += Math.max(-FARMER.accel * dt, Math.min(FARMER.accel * dt, targetVx - f.vx));
    f.x += f.vx * dt;
    if (Math.abs(home - f.x) < 24) f.mode = FARMER_PATROL;
  }
  f.x = Math.max(20, Math.min(LEVEL_LENGTH - 80, f.x));

  // --- Escape ------------------------------------------------------------
  if (!s.over && t.x >= ESCAPE_X) {
    s.over = true;
    s.escaped = true;
    s.outcome = 'escaped';
    s.score += SCORE.escapeBonus + s.lives * SCORE.lifeBonus;
    events |= EVENT_ESCAPED | EVENT_OVER;
    if (audio) audio.jingle();
  }
  // The caught sting plays once, on the step the last life goes.
  if (s.over && s.outcome === 'caught' && audio && !world.caughtPlayed) {
    world.caughtPlayed = true;
    audio.caught();
  }
  return events;
}
