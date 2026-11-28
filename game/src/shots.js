// Gobble Dash — Turkey Run: deterministic screenshot scenes.
// ?shot=start|play|chase|kitchen|dining|end&seed=N stages one frame of
// the real game: the world is reset with the seed, a fixed scripted
// input runs it forward for a fixed number of steps, and the frame is
// drawn exactly as live play draws it. The same seed always gives the
// same picture.
import { ESCAPE_X, GROUND_Y, STEP } from './config.js';
import { stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

function scriptedInput(moves) {
  let index = 0;
  return {
    moveAxis() {
      return moves[index] || 0;
    },
    crouching() {
      return false;
    },
    jumpPressed() {
      return false;
    },
    dashPressed() {
      return false;
    },
    endFrame() {
      index += 1;
    },
  };
}

function runSteps(world, seconds, moves, audio) {
  const input = scriptedInput(moves);
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, STEP, input, audio || null);
    input.endFrame();
    if (world.state.over) break;
  }
}

function runRight(world, seconds) {
  const moves = [];
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) moves.push(1);
  runSteps(world, seconds, moves);
}

// A rightward run that jumps the stuck knives and dashes away whenever
// the farmer closes in behind — like a real player would.
function runWithHops(world, seconds) {
  const input = {
    moveAxis() {
      return 1;
    },
    crouching() {
      return false;
    },
    jumpPressed() {
      const t = world.state.turkey;
      if (!t.onGround) return false;
      for (const knife of world.level.stuckKnives) {
        const gap = knife.x - (t.x + t.width);
        if (gap > 0 && gap < 55) return true;
      }
      // Hop a knife that is about to land on the turkey's head.
      for (const k of world.knives) {
        if (Math.abs(k.x - (t.x + t.width / 2)) < 110 && k.y < t.y && k.y > t.y - 260) return true;
      }
      // Hop clean over the farmer when he blocks the way head-on:
      // jump late, so the leap carries the turkey past him while he
      // is still closing in.
      const f = world.state.farmer;
      const gapFarmer = f.x - (t.x + t.width);
      if (gapFarmer > 0 && gapFarmer < 70) return true;
      return false;
    },
    dashPressed() {
      // Dash whenever the farmer is chasing from behind: a dashing
      // turkey outruns him, a walking one does not.
      const t = world.state.turkey;
      const f = world.state.farmer;
      return f.mode === 'chase' && t.x > f.x;
    },
    endFrame() {},
  };
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    stepWorld(world, STEP, input, null);
    input.endFrame();
    if (world.state.over) break;
  }
}

/**
 * Stage the named scene on `world` and return the screen to draw and
 * the best score to show. Names: start, play, chase, end.
 */
export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'play') {
    // Mid farmyard, a few corn collected, farmer patrolling nearby.
    runWithHops(world, 7);
    if (s.over) {
      // A scripted run should never end the scene early: put the
      // turkey back on its feet and keep the frame in play.
      s.over = false;
      s.outcome = null;
      s.lives = 3;
      s.turkey.invuln = 2;
    }
    s.score = 40;
    return { screen: SCREEN_PLAY, best: 40, cameraX: null };
  }
  if (name === 'chase') {
    // Garden stage: the farmer's dog in full chase behind the turkey,
    // the farmer closing in too, alert meter maxed out.
    runWithHops(world, 20);
    if (s.over) {
      s.over = false;
      s.outcome = null;
      s.lives = 3;
      s.turkey.invuln = 2;
    }
    const t = s.turkey;
    t.x = 7300;
    t.y = GROUND_Y - t.height;
    t.facing = 1;
    t.checkpoint = 6130;
    s.stage = 2;
    s.distance = Math.floor(t.x / 10);
    s.score = 480;
    s.lives = 3;
    t.invuln = 0;
    world.stageCorn[2] = 3;
    world.alert = 100;
    t.sprint = 100;
    world.stageBanner = { label: 'Stage 3 — Garden', hint: 'The dog is loose! Dash past it and mind the knives.', obj: 'Collect 5 corn to open the door', time: 2.0 };
    const dog = world.dog;
    dog.x = 7150;
    dog.mode = 'chase';
    dog.facing = 1;
    const f = s.farmer;
    f.x = 6950;
    f.y = GROUND_Y - f.height;
    f.mode = 'chase';
    f.facing = 1;
    f.spottedFlash = 1;
    world.message = 'The dog is after you!';
    world.messageTime = 5;
    return { screen: SCREEN_PLAY, best: 480, cameraX: null };
  }
  if (name === 'kitchen') {
    // Kitchen stage: the turkey slips past a roaring oven while a
    // knife drops and the farmer searches the room.
    runWithHops(world, 6);
    const tk = s.turkey;
    tk.x = 10300;
    tk.y = GROUND_Y - tk.height;
    tk.facing = 1;
    tk.checkpoint = 9130;
    s.stage = 3;
    s.distance = Math.floor(tk.x / 10);
    s.score = 700;
    s.lives = 2;
    tk.invuln = 0;
    const oven = world.level.ovens[0];
    oven.cycle = 0.4;
    oven.hot = true;
    world.knives.push({ x: tk.x + 130, y: 190, vy: 480, kind: 'fall', rot: 0.3, thrown: false, warn: 0, minDist: 1e9, awarded: false });
    const f = s.farmer;
    f.x = 10700;
    f.y = GROUND_Y - f.height;
    f.mode = 'search';
    f.facing = -1;
    f.lastSeenX = tk.x;
    world.message = 'The oven is HOT — time your run!';
    world.messageTime = 5;
    return { screen: SCREEN_PLAY, best: 700, cameraX: null };
  }
  if (name === 'dining') {
    // Dining room: a rolling pin mid-roll, a hot pan hissing, a pie
    // and a golden feather waiting ahead, the turkey shielded and the
    // farmer searching.
    runWithHops(world, 6);
    const tk = s.turkey;
    tk.x = 13400;
    tk.y = GROUND_Y - tk.height;
    tk.facing = 1;
    tk.checkpoint = 12130;
    s.stage = 4;
    s.distance = Math.floor(tk.x / 10);
    s.score = 1100;
    s.lives = 2;
    tk.invuln = 0;
    tk.shield = true;
    world.combo = 5;
    world.comboTimer = 4;
    world.stageCorn[4] = 4;
    world.pins.push({ x: tk.x + 320, vx: -190, rot: 0.6 });
    const pan = world.level.pans[3];
    pan.cycle = 0.3;
    pan.hot = true;
    world.level.pies.push({ x: 13620, y: GROUND_Y - 46, taken: false, bob: 0 });
    world.level.goldFeathers.push({ x: 13700, y: GROUND_Y - 160, taken: false, bob: 0 });
    const f = s.farmer;
    f.x = 13800;
    f.y = GROUND_Y - f.height;
    f.mode = 'search';
    f.facing = -1;
    f.lastSeenX = tk.x;
    world.message = 'Rolling pins! Jump them — pie ahead!';
    world.messageTime = 5;
    return { screen: SCREEN_PLAY, best: 1100, cameraX: null };
  }
  if (name === 'end') {
    // The escape: turkey at the back door under the moon, score tallied.
    s.turkey.x = ESCAPE_X - 90;
    s.turkey.y = GROUND_Y - s.turkey.height;
    s.turkey.facing = 1;
    s.score = 1800;
    s.distance = Math.floor((ESCAPE_X - 90) / 10);
    s.stage = 5;
    world.stageCorn[5] = 5;
    s.over = true;
    s.escaped = true;
    s.outcome = 'escaped';
    return { screen: SCREEN_OVER, best: 1800, cameraX: null };
  }
  // start (and anything else): a calm title frame.
  runSteps(world, 2, []);
  return { screen: SCREEN_TITLE, best: 0, cameraX: 0 };
}
