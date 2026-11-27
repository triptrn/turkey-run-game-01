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
};

let screen = SCREEN_TITLE;
let best = 0;
let cameraX = 0;
let clock = 0;
let accumulator = 0;
let lastTime = 0;
let shotMode = false;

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
    return;
  }
  drawWorld(ctx, world, cameraX, clock);
  drawHud(ctx, world, clock);
  if (screen === SCREEN_PAUSE) drawPause(ctx);
  if (screen === SCREEN_OVER) drawOver(ctx, world.state, clock);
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
  cameraX = cameraFor(world.state.turkey.x);
  if (world.state.over) {
    screen = SCREEN_OVER;
    best = Math.max(best, world.state.score);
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
  const elapsed = Math.min(0.1, (now - lastTime) / 1000 || 0);
  lastTime = now;
  handleKeys();
  accumulator += elapsed;
  while (accumulator >= STEP) {
    update(STEP);
    accumulator -= STEP;
  }
  input.endFrame();
  draw();
}

function boot() {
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
