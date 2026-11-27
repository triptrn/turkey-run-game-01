// Gobble Dash — Turkey Run: everything drawn.
// Original canvas art only: the turkey, the farmer, the farmyard, the
// barn, the kitchen, the HUD and every screen, all painted with paths
// and arcs in one autumn palette. No images, no fonts from the network.
import { ESCAPE_X, GROUND_Y, LEVEL_LENGTH, STAGES, VIEW, stageAt } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSE = 'pause';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function text(ctx, str, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function outlineText(ctx, str, x, y, size, color, align, weight) {
  ctx.font = `${weight || 'bold'} ${size}px Trebuchet MS, Verdana, sans-serif`;
  ctx.textAlign = align || 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(60,20,5,0.85)';
  ctx.strokeText(str, x, y);
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// --- The turkey ----------------------------------------------------------
export function drawTurkey(ctx, x, y, w, h, facing, t, opts) {
  const hidden = opts && opts.hidden;
  const flash = opts && opts.flash;
  const run = opts && opts.run ? Math.sin(t * 18) : 0;
  const bob = opts && opts.run ? Math.abs(Math.sin(t * 18)) * 3 : Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing, 1);
  if (flash && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (hidden) ctx.globalAlpha = 0.75;
  // Tail fan: five autumn feathers.
  const tailColors = ['#c0392b', '#e67e22', '#f1c40f', '#d35400', '#a93226'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -Math.PI / 2 + (i - 2) * 0.42;
    ctx.save();
    ctx.translate(-16, -30 - bob);
    ctx.rotate(angle);
    ctx.fillStyle = tailColors[i];
    ellipse(ctx, 0, -26, 9, 26);
    ctx.fillStyle = '#f9e79f';
    ellipse(ctx, 0, -38, 4, 8);
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e67e22';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6 + run * 6, 0);
  ctx.moveTo(6, -12);
  ctx.lineTo(6 - run * 6, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = '#7b4b2a';
  ellipse(ctx, 0, -26 - bob, 26, 24);
  ctx.fillStyle = '#93582f';
  ellipse(ctx, 2, -30 - bob, 20, 18);
  // Wing.
  ctx.fillStyle = '#5d3a1f';
  ctx.save();
  ctx.translate(-4, -28 - bob);
  ctx.rotate(0.3 + run * 0.08);
  ellipse(ctx, 0, 0, 15, 9);
  ctx.restore();
  // Neck and head.
  ctx.fillStyle = '#8d5a2b';
  ellipse(ctx, 16, -52 - bob, 8, 14);
  ctx.fillStyle = '#f5f5f5';
  ellipse(ctx, 20, -66 - bob, 13, 12);
  // Beak, wattle and snood.
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(30, -68 - bob);
  ctx.lineTo(42, -64 - bob);
  ctx.lineTo(30, -60 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 26, -56 - bob, 4, 7);
  ctx.fillStyle = '#000';
  ellipse(ctx, 23, -69 - bob, 2, 2.5);
  // Little red comb of feathers on top.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 16, -78 - bob, 5, 4);
  ctx.restore();
}

// --- The farmer ------------------------------------------------------------
export function drawFarmer(ctx, x, y, w, h, facing, t, mode) {
  const walk = Math.sin(t * 10);
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing, 1);
  // Legs in work boots.
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-8 + walk * 7, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - walk * 7, 0);
  ctx.stroke();
  // Blue overalls, red shirt.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -20, -72, 40, 42, 8);
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  roundRect(ctx, -18, -52, 36, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(-14, -50, 5, 18);
  ctx.fillRect(9, -50, 5, 18);
  // Arms: one reaching forward when chasing.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (mode === 'chase') {
    ctx.moveTo(14, -66);
    ctx.lineTo(34, -58 + walk * 3);
  } else {
    ctx.moveTo(14, -66);
    ctx.lineTo(26, -40 + walk * 4);
  }
  ctx.moveTo(-14, -66);
  ctx.lineTo(-26, -40 - walk * 4);
  ctx.stroke();
  // Head with beard and straw hat.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, 0, -82, 15, 14);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 0, -70, 13, 8);
  ctx.fillStyle = '#000';
  ellipse(ctx, 5, -84, 2, 2.5);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, -94, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ellipse(ctx, 0, -98, 14, 8);
  // Angry brows while chasing.
  if (mode === 'chase' || mode === 'search') {
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(11, -86);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCorn(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 0, 0, 9, 16);
  ctx.strokeStyle = '#d4a017';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -14);
    ctx.lineTo(i * 5, 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#27ae60';
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(0, 24);
  ctx.lineTo(6, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 2.4 + bob) * 4;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(0.5 + Math.sin(t * 2 + bob) * 0.15);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, 0, 0, 7, 18);
  ctx.fillStyle = '#f9e79f';
  ellipse(ctx, 0, -6, 3, 10);
  ctx.strokeStyle = '#a93226';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.restore();
}

function drawKnife(ctx, x, y, rot, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale || 1, scale || 1);
  ctx.fillStyle = '#d5dbdb';
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(9, -8);
  ctx.lineTo(9, 8);
  ctx.lineTo(0, 16);
  ctx.lineTo(-9, 8);
  ctx.lineTo(-9, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d3a1f';
  roundRect(ctx, -6, 14, 12, 22, 4);
  ctx.fill();
  ctx.restore();
}

function drawHayBale(ctx, x, y, w, h) {
  ctx.fillStyle = '#d4a017';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = '#a67c00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 10);
  ctx.lineTo(x + w - 8, y + 10);
  ctx.moveTo(x + 8, y + h - 10);
  ctx.lineTo(x + w - 8, y + h - 10);
  ctx.stroke();
  ctx.strokeStyle = '#f1c40f';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 12 + i * 12, y + 16);
    ctx.lineTo(x + 10 + i * 12, y + h - 16);
    ctx.stroke();
  }
}

function drawOven(ctx, x, y, w, hot, t) {
  ctx.fillStyle = '#7b241c';
  roundRect(ctx, x, y, w, 150, 10);
  ctx.fill();
  ctx.fillStyle = '#922b21';
  roundRect(ctx, x + 10, y + 10, w - 20, 60, 6);
  ctx.fill();
  // Window glow when hot.
  ctx.fillStyle = hot ? '#ff9f1c' : '#2c1a12';
  roundRect(ctx, x + 22, y + 80, w - 44, 46, 6);
  ctx.fill();
  if (hot) {
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 40 + i * 36 + Math.sin(t * 9 + i * 2) * 4;
      ctx.beginPath();
      ctx.moveTo(fx, y + 122);
      ctx.quadraticCurveTo(fx - 10, y + 96, fx, y + 84 + Math.sin(t * 11 + i) * 4);
      ctx.quadraticCurveTo(fx + 10, y + 96, fx, y + 122);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#f9e79f';
  text(ctx, 'OVEN', x + w / 2, y + 40, 20, '#f9e79f', 'center', 'bold');
}

function drawBackground(ctx, stage, camX, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, stage.skyTop);
  grad.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  ctx.fillStyle = '#ffe9a8';
  ellipse(ctx, VIEW.width - 140, 90, 46, 46);
  ctx.fillStyle = 'rgba(255,233,168,0.35)';
  ellipse(ctx, VIEW.width - 140, 90, 66, 66);
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 - camX * 0.25 + t * 6) % (VIEW.width + 300) + VIEW.width + 300) % (VIEW.width + 300) - 150;
    ellipse(ctx, cx, 70 + i * 34, 52, 18);
    ellipse(ctx, cx + 34, 76 + i * 34, 38, 14);
  }
  // Distant hills / rooftops, parallax.
  ctx.fillStyle = stage.id === 'kitchen' ? '#6e2c1a' : '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const wx = x + camX * 0.5;
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin(wx * 0.008) * 34 - Math.sin(wx * 0.021) * 14);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Fence posts in the farmyard, wall beams in the barn, tiles in the kitchen.
  if (stage.id === 'farmyard') {
    ctx.fillStyle = '#8a5a2b';
    const start = -((camX * 0.8) % 90);
    for (let x = start; x < VIEW.width; x += 90) {
      ctx.fillRect(x, GROUND_Y - 46, 8, 46);
    }
    ctx.fillRect(0, GROUND_Y - 40, VIEW.width, 6);
    ctx.fillRect(0, GROUND_Y - 22, VIEW.width, 6);
  } else if (stage.id === 'barn') {
    ctx.fillStyle = '#5d3a1f';
    for (let i = 0; i < 5; i += 1) {
      const bx = ((i * 300 - camX * 0.7) % (VIEW.width + 300) + VIEW.width + 300) % (VIEW.width + 300) - 150;
      ctx.fillRect(bx, 0, 16, GROUND_Y);
    }
  } else {
    ctx.fillStyle = '#e8dcc8';
    const start = -((camX * 0.8) % 64);
    for (let x = start; x < VIEW.width; x += 64) {
      ctx.fillRect(x, 0, 3, GROUND_Y);
    }
    for (let y = 0; y < GROUND_Y; y += 64) {
      ctx.fillRect(0, y, VIEW.width, 3);
    }
  }
  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Grass tufts / floorboards scrolling past.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  const step = 70;
  const off = -((camX) % step);
  for (let x = off; x < VIEW.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 14);
    ctx.lineTo(x + 8, GROUND_Y + 30);
    ctx.moveTo(x + 16, GROUND_Y + 14);
    ctx.lineTo(x + 10, GROUND_Y + 32);
    ctx.stroke();
  }
}

export function drawHud(ctx, world, t) {
  const state = world.state;
  ctx.fillStyle = 'rgba(40,16,4,0.72)';
  roundRect(ctx, 14, 12, 560, 52, 12);
  ctx.fill();
  text(ctx, `SCORE ${state.score}`, 32, 38, 24, '#ffd166', 'left');
  text(ctx, `DIST ${state.distance}m`, 220, 38, 24, '#fdebd0', 'left');
  // Lives as little hearts.
  for (let i = 0; i < 3; i += 1) {
    const hx = 420 + i * 34;
    const hy = 38;
    ctx.fillStyle = i < state.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 12, hy - 4, hx - 6, hy - 12, hx, hy - 4);
    ctx.bezierCurveTo(hx + 6, hy - 12, hx + 12, hy - 4, hx, hy + 8);
    ctx.fill();
  }
  // Stage badge, top right.
  const stage = STAGES[state.stage];
  ctx.fillStyle = 'rgba(40,16,4,0.72)';
  roundRect(ctx, VIEW.width - 330, 12, 316, 52, 12);
  ctx.fill();
  text(ctx, stage.label, VIEW.width - 30, 38, 22, '#ffd166', 'right');
  // Farmer alert.
  const f = state.farmer;
  if (f.mode === 'chase' || f.spottedFlash > 0) {
    const blink = Math.floor(t * 6) % 2 === 0;
    ctx.fillStyle = blink ? '#c0392b' : '#e74c3c';
    roundRect(ctx, VIEW.width / 2 - 130, 76, 260, 44, 10);
    ctx.fill();
    text(ctx, 'SPOTTED! RUN!', VIEW.width / 2, 98, 26, '#fff', 'center');
  } else if (f.mode === 'search') {
    ctx.fillStyle = 'rgba(40,16,4,0.72)';
    roundRect(ctx, VIEW.width / 2 - 170, 76, 340, 44, 10);
    ctx.fill();
    text(ctx, 'The farmer is searching... hide!', VIEW.width / 2, 98, 20, '#fdebd0', 'center');
  }
  // Toast message.
  if (world.messageTime > 0 && world.message) {
    ctx.fillStyle = 'rgba(40,16,4,0.8)';
    const w = 420;
    roundRect(ctx, VIEW.width / 2 - w / 2, 132, w, 40, 10);
    ctx.fill();
    text(ctx, world.message, VIEW.width / 2, 152, 22, '#ffd166', 'center');
  }
}

function drawDoor(ctx, x, t) {
  const glow = 0.6 + Math.sin(t * 3) * 0.25;
  ctx.fillStyle = `rgba(255,209,102,${glow})`;
  roundRect(ctx, x - 14, GROUND_Y - 210, 128, 210, 12);
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  roundRect(ctx, x, GROUND_Y - 196, 100, 196, 8);
  ctx.fill();
  ctx.fillStyle = '#fdebd0';
  ellipse(ctx, x + 82, GROUND_Y - 96, 7, 7);
  text(ctx, 'FREEDOM', x + 50, GROUND_Y - 226, 20, '#fff', 'center');
}

export function drawWorld(ctx, world, camX, t) {
  const s = world.state;
  const stage = stageAt(s.turkey.x);
  drawBackground(ctx, stage, camX, t);
  ctx.save();
  ctx.translate(-camX, 0);
  // Escape door at the end of the kitchen.
  drawDoor(ctx, ESCAPE_X, t);
  // Hay bales (drawn behind the turkey when it hides).
  for (const bale of world.level.bales) {
    drawHayBale(ctx, bale.x, GROUND_Y - bale.height, bale.width, bale.height);
  }
  // Ovens.
  for (const oven of world.level.ovens) {
    drawOven(ctx, oven.x, GROUND_Y - 150, oven.width, oven.hot, t);
  }
  // Stuck knives.
  for (const knife of world.level.stuckKnives) {
    drawKnife(ctx, knife.x + knife.width / 2, GROUND_Y - knife.height / 2, 0.15, 1);
  }
  // Collectibles.
  for (const cob of world.level.corn) {
    if (!cob.taken) drawCorn(ctx, cob.x, cob.y, t, cob.bob);
  }
  for (const feather of world.level.feathers) {
    if (!feather.taken) drawFeather(ctx, feather.x, feather.y, t, feather.bob);
  }
  // Falling / thrown knives.
  for (const k of world.knives) {
    drawKnife(ctx, k.x, k.y, k.rot, k.thrown ? 1.1 : 1);
  }
  // Farmer, then turkey (turkey on top so it reads as the hero).
  const f = s.farmer;
  const running = f.mode === 'chase';
  drawFarmer(ctx, f.x, f.y, f.width, f.height, f.facing, t + (running ? 2 : 0), f.mode);
  const tk = s.turkey;
  const moving = Math.abs(tk.vx) > 20;
  drawTurkey(ctx, tk.x, tk.y, tk.width, tk.height, tk.facing, t, {
    run: moving,
    hidden: tk.hidden,
    flash: tk.invuln > 0,
  });
  // Vision cone hint while the farmer patrols.
  if (f.mode === 'patrol') {
    ctx.fillStyle = 'rgba(255,209,102,0.10)';
    ctx.beginPath();
    ctx.moveTo(f.x + f.width / 2, f.y + 30);
    ctx.lineTo(f.x + f.width / 2 + f.facing * 430, f.y + 90);
    ctx.lineTo(f.x + f.width / 2 + f.facing * 430, f.y - 40);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawPanel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30,12,3,0.82)';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 3;
  roundRect(ctx, x + 6, y + 6, w - 12, h - 12, 12);
  ctx.stroke();
}

export function drawTitle(ctx, t, best) {
  // Warm autumn title scene: big turkey, farm, and the stakes.
  const stage = STAGES[0];
  drawBackground(ctx, stage, 0, t);
  drawHayBale(ctx, 120, GROUND_Y - 74, 96, 74);
  drawHayBale(ctx, VIEW.width - 230, GROUND_Y - 74, 96, 74);
  // Hero turkey on the left, farmer on the right, clear of the button.
  drawTurkey(ctx, 150, GROUND_Y - 168, 150, 135, 1, t, { run: false });
  drawFarmer(ctx, VIEW.width - 300, GROUND_Y - 150, 100, 148, -1, t, 'patrol');
  ctx.fillStyle = 'rgba(30,12,3,0.35)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  outlineText(ctx, 'GOBBLE DASH', VIEW.width / 2, 118, 84, '#ffd166', 'center');
  outlineText(ctx, '— TURKEY RUN —', VIEW.width / 2, 182, 34, '#fdebd0', 'center');
  text(ctx, 'Thanksgiving is coming. The farmer wants YOU for dinner.', VIEW.width / 2, 232, 24, '#fff', 'center');
  text(ctx, 'Run the farmyard, sneak through the barn, dodge the oven', VIEW.width / 2, 264, 24, '#fff', 'center');
  text(ctx, 'and escape out the kitchen back door!', VIEW.width / 2, 296, 24, '#fff', 'center');
  drawPanel(ctx, VIEW.width / 2 - 330, 330, 660, 150, 18);
  text(ctx, 'ARROWS / WASD — run      SPACE — jump / air-dash', VIEW.width / 2, 362, 22, '#ffd166', 'center');
  text(ctx, 'DOWN — hide behind hay bales      SHIFT — dash', VIEW.width / 2, 396, 22, '#ffd166', 'center');
  text(ctx, 'Mouse — steer      P — pause      R — restart      M — mute', VIEW.width / 2, 430, 22, '#ffd166', 'center');
  text(ctx, 'Corn +10   Feather +25   Escape +500   3 lives — good luck!', VIEW.width / 2, 462, 20, '#fdebd0', 'center');
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.fillStyle = `rgba(241,196,15,${pulse})`;
  roundRect(ctx, VIEW.width / 2 - 170, 510, 340, 62, 14);
  ctx.fill();
  text(ctx, 'CLICK or press ENTER to play', VIEW.width / 2, 541, 26, '#3b2503', 'center');
  if (best > 0) text(ctx, `Best score: ${best}`, VIEW.width / 2, 606, 22, '#ffd166', 'center');
  text(ctx, 'An original game — no dinner was served in its making.', VIEW.width / 2, 668, 16, 'rgba(255,255,255,0.75)', 'center');
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,8,2,0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawPanel(ctx, VIEW.width / 2 - 260, 240, 520, 220, 18);
  outlineText(ctx, 'PAUSED', VIEW.width / 2, 300, 52, '#ffd166', 'center');
  text(ctx, 'The farmer waits for no turkey...', VIEW.width / 2, 356, 22, '#fdebd0', 'center');
  text(ctx, 'P or click — keep running      R — restart', VIEW.width / 2, 404, 20, '#fff', 'center');
}

export function drawOver(ctx, state, t) {
  ctx.fillStyle = 'rgba(20,8,2,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawPanel(ctx, VIEW.width / 2 - 330, 150, 660, 380, 18);
  if (state.outcome === 'escaped') {
    outlineText(ctx, 'ESCAPED!', VIEW.width / 2, 216, 64, '#7ee081', 'center');
    text(ctx, 'You slipped out the kitchen back door —', VIEW.width / 2, 282, 24, '#fff', 'center');
    text(ctx, 'no turkey dinner tonight!', VIEW.width / 2, 314, 24, '#fff', 'center');
    drawTurkey(ctx, VIEW.width / 2 - 40, 360, 80, 72, 1, t, { run: false });
  } else {
    outlineText(ctx, 'CAUGHT!', VIEW.width / 2, 216, 64, '#e74c3c', 'center');
    text(ctx, 'The farmer got you... Thanksgiving dinner it is.', VIEW.width / 2, 282, 24, '#fff', 'center');
    text(ctx, 'The other turkeys are counting on you — try again!', VIEW.width / 2, 314, 24, '#fff', 'center');
    drawFarmer(ctx, VIEW.width / 2 - 40, 350, 80, 118, 1, t, 'patrol');
  }
  text(ctx, `SCORE ${state.score}     DISTANCE ${state.distance}m`, VIEW.width / 2, 452, 26, '#ffd166', 'center');
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.fillStyle = `rgba(241,196,15,${pulse})`;
  roundRect(ctx, VIEW.width / 2 - 200, 478, 400, 56, 14);
  ctx.fill();
  text(ctx, 'Press R or CLICK to run again', VIEW.width / 2, 506, 22, '#3b2503', 'center');
}
