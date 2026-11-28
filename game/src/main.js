// Gobble Dash — Turkey Run: boot, fixed-step loop and screens.
// Owns the canvas, the state machine (title, play, pause, over), the
// camera, and the ?shot= screenshot mode. The rules live in world.js,
// the pictures in render.js, the sounds in audio.js.
import { LEVEL_LENGTH, STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, stepWorld } from './world.js';
import { drawOver, drawPause, drawTitle, drawWorld, drawHud, SCREEN_OVER, SCREEN_PAUSE, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? Math.floor(seedParam) : 20261127;

const world = createWorld(seed);
const input = createInput(canvas);
const audio = createAudio();

// Read-only handle for automated play-tests.
window.__gobble = {
  world,
  getScreen: () => screen,
  getBest: () => best,
  getFps: () => {
    const samples = fpsSamples.slice();
    return {
      current: samples.length ? samples[samples.length - 1] : 0,
      min: samples.length ? Math.min(...samples) : 0,
      avg: samples.length ? samples.reduce((a, b) => a + b, 0) / samples.length : 0,
      samples,
    };
  },
};

let screen = SCREEN_TITLE;
let best = 0;
let cameraX = 0;
let clock = 0;
let accumulator = 0;
let lastTime = 0;
let shotMode = false;
// Screen-transition fade: spikes to 1 on every screen change, then
// eases back to clear — title → play → pause → end all crossfade.
let fade = 0;
let lastScreen = SCREEN_TITLE;
// Frame-rate watch: samples of real frames per second, one per second,
// so a play-test can prove the game holds 60fps under load.
let fpsFrames = 0;
let fpsWindow = 0;
const fpsSamples = [];

// Best score, kept on this machine only (localStorage, no network).
const BEST_KEY = 'gobble-dash-best';
function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    const n = raw === null ? 0 : Number(raw);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}
function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch {
    /* private mode or storage off: the score just does not persist */
  }
}

function announce(message) {
  if (status) status.textContent = message;
}

function cameraFor(turkeyX) {
  return Math.max(0, Math.min(LEVEL_LENGTH - VIEW.width, turkeyX - 420));
}

function draw() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (screen === SCREEN_TITLE) {
    drawTitle(ctx, clock, best);
  } else {
    // Camera shake applies to the world only, never to the HUD.
    ctx.save();
    if (world.shake > 0) {
      ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
    }
    drawWorld(ctx, world, cameraX, clock);
    ctx.restore();
    drawHud(ctx, world, clock);
    if (screen === SCREEN_PAUSE) drawPause(ctx);
    if (screen === SCREEN_OVER) drawOver(ctx, world.state, clock);
  }
  // Crossfade on every screen change.
  if (fade > 0) {
    ctx.fillStyle = `rgba(20,8,2,${fade * 0.7})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function startGame() {
  world.reset();
  world.state.screen = 'play';
  screen = SCREEN_PLAY;
  cameraX = 0;
  audio.unlock();
  audio.gobble();
  announce('Gobble Dash started. Run from the farmer!');
}

function restartGame() {
  startGame();
}

function update(dt) {
  clock += dt;
  if (screen !== SCREEN_PLAY) return;
  input.turkeyX = world.state.turkey.x;
  input.cameraX = cameraX;
  const events = stepWorld(world, dt, input, audio);
  // Smooth camera: it chases the turkey with a lookahead, easing in
  // instead of snapping, so fast runs never jolt the frame.
  const targetCam = cameraFor(world.state.turkey.x + world.state.turkey.vx * 0.35);
  cameraX += (targetCam - cameraX) * (1 - Math.exp(-6 * dt));
  if (world.state.over) {
    screen = SCREEN_OVER;
    best = Math.max(best, world.state.score);
    if (best > 0) saveBest(best);
    audio.hissStop();
    announce(world.state.outcome === 'escaped'
      ? `Escaped! Score ${world.state.score}. Press R to run again.`
      : `Caught! Score ${world.state.score}. Press R to run again.`);
  }
}

function handleKeys() {
  if (input.wasPressed('KeyM')) {
    const muted = audio.toggleMute();
    announce(muted ? 'Sound muted.' : 'Sound on.');
  }
  if (screen === SCREEN_TITLE) {
    if (input.wasPressed('Enter') || input.wasPressed('Space') || input.consumeClick()) {
      startGame();
    }
    return;
  }
  if (screen === SCREEN_OVER) {
    if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.consumeClick()) {
      restartGame();
    }
    return;
  }
  if (screen === SCREEN_PAUSE) {
    if (input.wasPressed('KeyP') || input.wasPressed('Escape') || input.consumeClick()) {
      screen = SCREEN_PLAY;
      announce('Resumed.');
    } else if (input.wasPressed('KeyR')) {
      restartGame();
    }
    return;
  }
  // Playing.
  if (input.wasPressed('KeyP') || input.wasPressed('Escape')) {
    screen = SCREEN_PAUSE;
    audio.hissStop();
    announce('Paused.');
  } else if (input.wasPressed('KeyR')) {
    restartGame();
  }
  input.consumeClick();
}

function frame(now) {
  if (shotMode) return;
  requestAnimationFrame(frame);
  // Delta clamped tight: a hiccup can never teleport the world, and
  // the fixed step stays stable at 60Hz.
  const elapsed = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  // Slow motion runs on real time: a pocket watch or a close call
  // bends the world for a few real seconds, then it snaps back.
  if (world.slowmo > 0) world.slowmo = Math.max(0, world.slowmo - elapsed);
  const scaled = world.slowmo > 0 ? elapsed * world.slowmoFactor : elapsed;
  fpsFrames += 1;
  fpsWindow += elapsed;
  if (fpsWindow >= 1) {
    fpsSamples.push(Math.round(fpsFrames / fpsWindow));
    if (fpsSamples.length > 30) fpsSamples.shift();
    fpsFrames = 0;
    fpsWindow = 0;
  }
  handleKeys();
  accumulator += scaled;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  input.endFrame();
  if (screen !== lastScreen) {
    fade = 1;
    lastScreen = screen;
  }
  if (fade > 0) fade = Math.max(0, fade - elapsed * 2.4);
  draw();
}

function boot() {
  best = loadBest();
  if (shotName) {
    // Screenshot mode: stage one deterministic frame and stop.
    shotMode = true;
    const staged = stageShot(shotName, world);
    screen = staged.screen;
    best = staged.best;
    if (staged.screen === SCREEN_PLAY || staged.screen === SCREEN_OVER) {
      cameraX = cameraFor(world.state.turkey.x);
    } else {
      cameraX = 0;
    }
    clock = 1.2;
    draw();
    announce('Screenshot scene staged.');
    return;
  }
  screen = SCREEN_TITLE;
  announce('Gobble Dash — Turkey Run. Press Enter to play.');
  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(frame);
  });
}

canvas.addEventListener('mousedown', () => audio.unlock());
window.addEventListener('keydown', () => audio.unlock());
boot();
