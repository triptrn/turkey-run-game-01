// Gobble Dash — Turkey Run: the world.
// Builds the three-stage escape route (farmyard, barn, kitchen), runs the
// turkey's physics, the farmer's hunt, the knives and the oven, and keeps
// score, distance, lives and the win/lose state. Everything here is pure
// game logic; render.js only draws what this file reports.
import { ESCAPE_X, FARMER, GROUND_Y, LEVEL_LENGTH, SCORE, STAGES, TURKEY, stageIndexAt } from './config.js';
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
  // Corn trails the whole route; feathers sit higher and rarer.
  for (let x = 320; x < LEVEL_LENGTH - 300; x += 1) {
    const gap = range(rng, 150, 260);
    x += gap;
    if (x > LEVEL_LENGTH - 300) break;
    corn.push({ x, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
    if (rng() < 0.22) corn.push({ x: x + 46, y: GROUND_Y - 46, taken: false, bob: rng() * 6.28 });
  }
  for (let i = 0; i < 9; i += 1) {
    const x = 900 + i * 720 + range(rng, -120, 120);
    feathers.push({ x, y: GROUND_Y - 150 - rng() * 60, taken: false, bob: rng() * 6.28 });
  }
  // Hay bales: the turkey's hiding places, one or two per stage.
  const baleSpots = [700, 1500, 2050, 2900, 3600, 4300, 5200, 5900, 6500];
  for (const spot of baleSpots) {
    bales.push({ x: spot + range(rng, -50, 50), width: 96, height: 74 });
  }
  // Knives stuck in the ground: jump them or lose a life.
  const knifeSpots = [1150, 1850, 2750, 3350, 4050, 4650, 5450, 6150, 6650];
  for (const spot of knifeSpots) {
    stuckKnives.push({ x: spot + range(rng, -40, 40), width: 22, height: 54 });
  }
  // Two ovens guard the kitchen stage.
  ovens.push({ x: 5350, width: 150, cycle: 0, hot: false });
  ovens.push({ x: 6250, width: 150, cycle: 1.4, hot: false });
  return { corn, feathers, bales, stuckKnives, ovens };
}

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRandom(seed),
    state: null,
    level: null,
    farmer: null,
    knives: [],
    time: 0,
    knifeTimer: 0,
    throwTimer: 0,
    message: '',
    messageTime: 0,
    best: 0,
  };
  world.reset = function reset() {
    world.rng = makeRandom(seed);
    world.level = buildLevel(world.rng);
    world.knives = [];
    world.time = 0;
    world.knifeTimer = 2;
    world.throwTimer = 2;
    world.caughtPlayed = false;
    world.message = '';
    world.messageTime = 0;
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
        stepTimer: 0,
        checkpoint: 130,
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

function hurtTurkey(world, events) {
  const t = world.state.turkey;
  if (t.invuln > 0) return events;
  t.invuln = 2;
  t.vy = -320;
  t.onGround = false;
  world.state.lives -= 1;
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
  if (t.invuln > 0) return events;
  t.invuln = 2;
  world.state.lives -= 1;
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

  // --- Turkey movement -------------------------------------------------
  const move = input.moveAxis();
  t.crouch = input.crouching() && t.onGround;
  t.hidden = turkeyHidden(world);
  let speed = TURKEY.walkSpeed;
  if (t.dashTime > 0) {
    t.dashTime -= dt;
    speed = TURKEY.dashSpeed;
  } else if (t.crouch) {
    speed = 0;
  }
  t.vx = move * speed;
  if (move !== 0) t.facing = move;
  t.x += t.vx * dt;
  t.x = Math.max(20, Math.min(LEVEL_LENGTH - 60, t.x));

  if (input.jumpPressed()) {
    if (t.onGround) {
      t.vy = -TURKEY.jumpSpeed;
      t.onGround = false;
      if (audio) audio.jump();
    } else if (t.dashCooldown <= 0 && t.dashTime <= 0) {
      // Air dash: Space in mid-air gives a burst of speed.
      t.dashTime = TURKEY.dashTime;
      t.dashCooldown = TURKEY.dashCooldown;
      if (audio) audio.dash();
    }
  }
  if (input.dashPressed() && t.dashCooldown <= 0 && t.dashTime <= 0) {
    t.dashTime = TURKEY.dashTime;
    t.dashCooldown = TURKEY.dashCooldown;
    if (audio) audio.dash();
  }
  t.vy += TURKEY.gravity * dt;
  t.y += t.vy * dt;
  if (t.y + t.height >= GROUND_Y) {
    t.y = GROUND_Y - t.height;
    t.vy = 0;
    t.onGround = true;
  }
  if (t.onGround && Math.abs(t.vx) > 20) {
    t.stepTimer -= dt;
    if (t.stepTimer <= 0) {
      t.stepTimer = 0.34;
      if (audio) audio.step();
    }
  }

  // Stage + checkpoint + distance.
  s.stage = stageIndexAt(t.x);
  s.distance = Math.max(s.distance, Math.floor(t.x / 50));
  const stageStart = STAGES[s.stage].from + 130;
  if (t.x > stageStart + 200) t.checkpoint = stageStart;

  // --- Collectibles ----------------------------------------------------
  for (const cob of world.level.corn) {
    if (!cob.taken && Math.abs(t.x + t.width / 2 - cob.x) < 44 && Math.abs(t.y + t.height / 2 - cob.y) < 56) {
      cob.taken = true;
      s.score += SCORE.corn;
      events |= EVENT_COLLECT;
      if (audio) audio.collect();
    }
  }
  for (const feather of world.level.feathers) {
    if (!feather.taken && Math.abs(t.x + t.width / 2 - feather.x) < 46 && Math.abs(t.y + t.height / 2 - feather.y) < 58) {
      feather.taken = true;
      s.score += SCORE.feather;
      events |= EVENT_COLLECT;
      if (audio) audio.feather();
    }
  }

  // --- Stuck knives: jump them -----------------------------------------
  for (const knife of world.level.stuckKnives) {
    if (t.invuln <= 0 && t.x + t.width > knife.x + 2 && t.x < knife.x + knife.width - 2 &&
        t.y + t.height > GROUND_Y - knife.height + 8) {
      events = hurtTurkey(world, events);
      t.x -= 60 * t.facing;
      if (audio) audio.hurt();
      break;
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
    if (ovenHot && s.stage === 2) audio.hissStart();
    else audio.hissStop();
  }

  // --- Falling knives in the barn and kitchen ---------------------------
  world.knifeTimer -= dt;
  if (stage.knifeRate > 0 && world.knifeTimer <= 0) {
    world.knifeTimer = 1 / stage.knifeRate + world.rng() * 0.8;
    world.knives.push({
      x: t.x + range(world.rng, -160, 420),
      y: -40,
      vy: 420 + stageIndexAt(t.x) * 60,
      kind: 'fall',
      rot: range(world.rng, -0.4, 0.4),
      thrown: false,
    });
    if (audio) audio.knife();
  }
  for (let i = world.knives.length - 1; i >= 0; i -= 1) {
    const k = world.knives[i];
    if (k.kind === 'fall') {
      k.y += k.vy * dt;
      if (k.y > GROUND_Y) world.knives.splice(i, 1);
    } else {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.vy += 900 * dt;
      if (k.y > GROUND_Y || k.x < 0 || k.x > LEVEL_LENGTH) world.knives.splice(i, 1);
    }
    if (t.invuln <= 0 && k.x > t.x - 6 && k.x < t.x + t.width + 6 && k.y > t.y - 10 && k.y < t.y + t.height) {
      events = hurtTurkey(world, events);
      if (audio) audio.hurt();
      world.knives.splice(i, 1);
    }
  }

  // --- Farmer AI --------------------------------------------------------
  const sees = farmerSeesTurkey(world);
  const boost = STAGES[s.stage].farmerBoost;
  if (sees) {
    f.lastSeenX = t.x;
    f.loseTimer = 0;
    if (f.mode !== FARMER_CHASE) {
      f.mode = FARMER_CHASE;
      f.spottedFlash = 1.2;
      // The red SPOTTED banner in the HUD carries the warning.
      events |= EVENT_SPOTTED;
      if (audio) audio.alarm();
    }
  } else if (f.mode === FARMER_CHASE) {
    f.loseTimer += dt;
    if (f.loseTimer > FARMER.loseSightTime) {
      f.mode = FARMER_SEARCH;
      f.searchTimer = 3;
    }
  }

  if (f.mode === FARMER_PATROL) {
    f.vx = f.facing * FARMER.patrolSpeed;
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
    f.vx = dir * (FARMER.chaseSpeed + boost);
    f.x += f.vx * dt;
    // Thrown carving knife while the chase is on.
    world.throwTimer -= dt;
    if (world.throwTimer <= 0 && Math.abs(t.x - f.x) < FARMER.throwRange && Math.abs(t.x - f.x) > 90) {
      world.throwTimer = FARMER.throwEvery;
      const dirThrow = t.x > f.x ? 1 : -1;
      world.knives.push({
        x: f.x + f.width / 2,
        y: GROUND_Y - 130,
        vx: dirThrow * 380,
        vy: -160,
        kind: 'thrown',
        rot: 0.7,
        thrown: true,
      });
      if (audio) audio.knife();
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
      f.vx = dir * FARMER.searchSpeed;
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
    f.vx = dir * FARMER.patrolSpeed;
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
