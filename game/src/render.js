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
// Drawn like a real bird: a layered tail fan, scalloped body feathers,
// a wing that spreads in the air, proper legs with toes, and a beak
// with wattle and snood. Leans into a fast run and squashes on landing.
export function drawTurkey(ctx, x, y, w, h, facing, t, opts) {
  const hidden = opts && opts.hidden;
  const flash = opts && opts.flash;
  const run = opts && opts.run ? Math.sin(t * 18) : 0;
  const airborne = opts && opts.airborne;
  const bob = opts && opts.run ? Math.abs(Math.sin(t * 18)) * 3 : Math.sin(t * 2) * 1.5;
  const lean = (opts && opts.lean) || 0;
  const sx = (opts && opts.squashX) || 1;
  const sy = (opts && opts.squashY) || 1;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing * sx, sy);
  ctx.rotate(lean * facing);
  if (flash && Math.floor(t * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  if (hidden) ctx.globalAlpha = 0.75;
  // Tail fan: two layers of autumn feathers, outer dark, inner bright,
  // each with a pale eye spot near the tip.
  const tailOuter = ['#8e2f1d', '#b4531f', '#c98a12', '#b4531f', '#8e2f1d'];
  const tailInner = ['#c0392b', '#e67e22', '#f1c40f', '#d35400', '#a93226'];
  for (let layer = 0; layer < 2; layer += 1) {
    const colors = layer === 0 ? tailOuter : tailInner;
    const len = layer === 0 ? 34 : 28;
    const spread = layer === 0 ? 0.5 : 0.42;
    for (let i = 0; i < 5; i += 1) {
      const angle = -Math.PI / 2 + (i - 2) * spread;
      ctx.save();
      ctx.translate(-16, -30 - bob);
      ctx.rotate(angle);
      ctx.fillStyle = colors[i];
      ellipse(ctx, 0, -len / 2 - 6, 9, len / 2 + 8);
      ctx.fillStyle = layer === 0 ? '#5d2a12' : '#f9e79f';
      ellipse(ctx, 0, -len - 2, 4, 7);
      ctx.restore();
    }
  }
  // Legs with feet: orange shins and three-toed feet.
  ctx.strokeStyle = '#d35400';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-6 + run * 6, -1);
  ctx.moveTo(6, -12);
  ctx.lineTo(6 - run * 6, -1);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  for (const fx of [-6 + run * 6, 6 - run * 6]) {
    ctx.beginPath();
    ctx.moveTo(fx, -1);
    ctx.lineTo(fx - 5, 0);
    ctx.moveTo(fx, -1);
    ctx.lineTo(fx, 0);
    ctx.moveTo(fx, -1);
    ctx.lineTo(fx + 5, 0);
    ctx.stroke();
  }
  // Body: dark bronze with scalloped feather rows.
  ctx.fillStyle = '#6e421f';
  ellipse(ctx, 0, -26 - bob, 26, 24);
  ctx.fillStyle = '#7b4b2a';
  ellipse(ctx, 0, -26 - bob, 24, 21);
  ctx.fillStyle = '#93582f';
  ellipse(ctx, 2, -30 - bob, 20, 18);
  ctx.strokeStyle = 'rgba(60,30,10,0.5)';
  ctx.lineWidth = 1.5;
  for (let r = 0; r < 3; r += 1) {
    ctx.beginPath();
    ctx.arc(-2, -18 - bob - r * 8, 16 - r * 2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  // Wing: layered, and spread wide while the turkey is airborne.
  ctx.fillStyle = '#4e2f16';
  ctx.save();
  ctx.translate(-4, -28 - bob);
  ctx.rotate(airborne ? -0.9 + run * 0.05 : 0.3 + run * 0.08);
  ellipse(ctx, 0, 0, 16, 9);
  ctx.fillStyle = '#5d3a1f';
  ellipse(ctx, 2, 1, 12, 7);
  ctx.strokeStyle = 'rgba(40,20,8,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(10, -4);
  ctx.moveTo(-11, 0);
  ctx.lineTo(9, 0);
  ctx.stroke();
  ctx.restore();
  // Neck and head.
  ctx.fillStyle = '#8d5a2b';
  ellipse(ctx, 16, -52 - bob, 8, 14);
  ctx.fillStyle = '#f5f5f5';
  ellipse(ctx, 20, -66 - bob, 13, 12);
  // Beak with a nostril, wattle and dangling snood.
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(30, -68 - bob);
  ctx.lineTo(42, -64 - bob);
  ctx.lineTo(30, -60 - bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d6608';
  ellipse(ctx, 34, -65 - bob, 1.5, 1);
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 26, -56 - bob, 4, 7);
  ctx.fillStyle = '#a93226';
  ellipse(ctx, 24, -72 - bob, 2.5, 5);
  ctx.fillStyle = '#000';
  ellipse(ctx, 23, -69 - bob, 2, 2.5);
  // Little red comb of feathers on top.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 16, -78 - bob, 5, 4);
  ctx.restore();
}

// --- The farmer ----------------------------------------------------------
// A heavy, believable farmhand: longer legs than the old drawing,
// arms swinging opposite the legs, a forward lean and a step bob
// when he runs, and an arm raised high while he winds up a throw.
export function drawFarmer(ctx, x, y, w, h, facing, t, mode, opts) {
  const windup = opts && opts.windup > 0;
  const running = mode === 'chase' || mode === 'search';
  const phase = t * (running ? 11 : 6);
  const legSwing = Math.sin(phase);
  const armSwing = Math.sin(phase + Math.PI);
  const bob = running ? Math.abs(Math.cos(phase)) * 3 : Math.sin(t * 2) * 1;
  const lean = mode === 'chase' ? 0.12 : mode === 'search' ? 0.05 : 0;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing, 1);
  ctx.rotate(lean);
  ctx.translate(0, -bob);
  // Legs in work boots, swinging with the run.
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -38);
  ctx.lineTo(-7 + legSwing * 9, -2);
  ctx.moveTo(7, -38);
  ctx.lineTo(7 - legSwing * 9, -2);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#2a1c10';
  ctx.fillRect(-13 + legSwing * 9, -6, 13, 6);
  ctx.fillRect(1 - legSwing * 9, -6, 13, 6);
  // Blue overalls over a red shirt, with a belt.
  ctx.fillStyle = '#b03a2e';
  roundRect(ctx, -20, -76, 40, 44, 9);
  ctx.fill();
  ctx.fillStyle = '#2e5fa3';
  roundRect(ctx, -18, -56, 36, 28, 6);
  ctx.fill();
  ctx.fillStyle = '#1d3a66';
  ctx.fillRect(-18, -56, 36, 5);
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(-14, -54, 5, 20);
  ctx.fillRect(9, -54, 5, 20);
  // Arms: swinging opposite the legs; raised high during a wind-up.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (windup) {
    ctx.moveTo(14, -70);
    ctx.lineTo(30, -96);
  } else if (mode === 'chase') {
    ctx.moveTo(14, -70);
    ctx.lineTo(34, -60 + armSwing * 8);
  } else {
    ctx.moveTo(14, -70);
    ctx.lineTo(26, -44 + armSwing * 5);
  }
  ctx.moveTo(-14, -70);
  ctx.lineTo(-26, -44 - armSwing * 5);
  ctx.stroke();
  // A carving knife in the raised hand while winding up.
  if (windup) {
    ctx.save();
    ctx.translate(30, -96);
    ctx.rotate(0.6);
    ctx.fillStyle = '#d5dbdb';
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(5, -4);
    ctx.lineTo(5, 4);
    ctx.lineTo(0, 8);
    ctx.lineTo(-5, 4);
    ctx.lineTo(-5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Head with beard, straw hat and brim shadow.
  ctx.fillStyle = '#f2c89b';
  ellipse(ctx, 0, -86, 15, 14);
  ctx.fillStyle = 'rgba(60,30,5,0.25)';
  ellipse(ctx, 0, -78, 14, 4);
  ctx.fillStyle = '#e8e8e8';
  ellipse(ctx, 0, -74, 13, 8);
  ctx.fillStyle = '#000';
  ellipse(ctx, 5, -88, 2, 2.5);
  ctx.fillStyle = '#f1c40f';
  ctx.beginPath();
  ctx.ellipse(0, -98, 27, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d4a017';
  ellipse(ctx, 0, -102, 14, 8);
  // Angry brows while chasing.
  if (mode === 'chase' || mode === 'search') {
    ctx.strokeStyle = '#3b2a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -94);
    ctx.lineTo(11, -90);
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
  // Warm light spilling out of a hot oven onto the floor and wall.
  if (hot) {
    const flicker = 0.35 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    const glow = ctx.createRadialGradient(x + w / 2, y + 110, 10, x + w / 2, y + 110, 260);
    glow.addColorStop(0, `rgba(255,159,28,${flicker})`);
    glow.addColorStop(1, 'rgba(255,159,28,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, y - 120, w + 380, 320);
  }
  ctx.fillStyle = '#6e1f16';
  roundRect(ctx, x, y, w, 150, 10);
  ctx.fill();
  ctx.fillStyle = '#922b21';
  roundRect(ctx, x + 10, y + 10, w - 20, 60, 6);
  ctx.fill();
  // Stove knobs.
  ctx.fillStyle = '#f9e79f';
  for (let i = 0; i < 3; i += 1) {
    ellipse(ctx, x + 34 + i * 40, y + 24, 6, 6);
  }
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
    // Heat shimmer rising from the top of the oven.
    ctx.strokeStyle = 'rgba(255,209,102,0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const sx = x + 40 + i * 36;
      ctx.beginPath();
      ctx.moveTo(sx, y - 4);
      ctx.quadraticCurveTo(sx + Math.sin(t * 7 + i * 3) * 8, y - 18, sx, y - 30);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#f9e79f';
  text(ctx, 'OVEN', x + w / 2, y + 52, 20, '#f9e79f', 'center', 'bold');
}

// Soft ground shadow: wide and dark on the ground, shrinking and
// fading as its owner jumps into the air.
function drawShadow(ctx, x, groundY, width, heightAbove) {
  const k = Math.max(0.25, 1 - heightAbove / 320);
  ctx.fillStyle = `rgba(20,8,2,${0.28 * k})`;
  ellipse(ctx, x, groundY + 6, width * k, 7 * k + 2);
}

// Cached sky gradient, one per stage: building a gradient every frame
// is a per-frame allocation we can skip.
let bgGrad = { stage: null, grad: null };

function drawBackground(ctx, stage, camX, t, opts) {
  if (bgGrad.stage !== stage.id) {
    const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    grad.addColorStop(0, stage.skyTop);
    grad.addColorStop(1, stage.skyBottom);
    bgGrad = { stage: stage.id, grad };
  }
  ctx.fillStyle = bgGrad.grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (stage.id === 'kitchen') {
    drawKitchenInterior(ctx, camX, t);
  } else if (stage.id === 'barn') {
    drawBarnInterior(ctx, camX, t);
  } else {
    drawFarmyard(ctx, stage, camX, t, opts && opts.calm);
  }
  drawGround(ctx, stage, camX, t);
}

// --- Farmyard: real sky, but layered and alive ----------------------------
// calm: the title screen's quiet version — no barn, trees or smoke
// behind the title panel, just sky, hills and fence.
function drawFarmyard(ctx, stage, camX, t, calm) {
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
  // Distant red barn with a silo, slow parallax — not on the calm
  // title backdrop, where it would sit behind the text panel.
  if (!calm) {
    const barnX = 240 - ((camX * 0.3) % (VIEW.width + 600));
    ctx.fillStyle = '#a83226';
    ctx.fillRect(barnX, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = '#7e241a';
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 150);
    ctx.lineTo(barnX + 95, GROUND_Y - 205);
    ctx.lineTo(barnX + 202, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a8f98';
    ctx.fillRect(barnX + 210, GROUND_Y - 190, 44, 190);
    ctx.fillStyle = '#6e747e';
    ctx.beginPath();
    ctx.arc(barnX + 232, GROUND_Y - 190, 22, Math.PI, 0);
    ctx.fill();
    // Thin smoke curling from the barn chimney.
    for (let i = 0; i < 5; i += 1) {
      const rise = ((t * 22 + i * 44) % 220);
      const sx = barnX + 60 + Math.sin((rise + i * 30) * 0.03) * 14;
      ctx.fillStyle = `rgba(240,235,225,${0.5 * (1 - rise / 220)})`;
      ellipse(ctx, sx, GROUND_Y - 210 - rise, 12 + rise * 0.09, 9 + rise * 0.06);
    }
    // Tree line: rounded autumn canopies, mid parallax.
    for (let i = 0; i < 6; i += 1) {
      const tx = ((i * 260 - camX * 0.5) % (VIEW.width + 400) + VIEW.width + 400) % (VIEW.width + 400) - 200;
      const ty = GROUND_Y - 84;
      ctx.fillStyle = '#5d3a1f';
      ctx.fillRect(tx - 4, ty, 9, 84);
      ctx.fillStyle = ['#b4531f', '#c98a12', '#8e2f1d'][i % 3];
      ellipse(ctx, tx, ty - 12, 52, 34);
      ellipse(ctx, tx - 30, ty + 2, 32, 22);
      ellipse(ctx, tx + 30, ty + 2, 32, 22);
    }
  }
  // Rolling hills.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW.width; x += 40) {
    const wx = x + camX * 0.5;
    ctx.lineTo(x, GROUND_Y - 60 - Math.sin(wx * 0.008) * 34 - Math.sin(wx * 0.021) * 14);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  // Fence posts.
  ctx.fillStyle = '#8a5a2b';
  const start = -((camX * 0.8) % 90);
  for (let x = start; x < VIEW.width; x += 90) {
    ctx.fillRect(x, GROUND_Y - 46, 8, 46);
  }
  ctx.fillRect(0, GROUND_Y - 40, VIEW.width, 6);
  ctx.fillRect(0, GROUND_Y - 22, VIEW.width, 6);
  // Pumpkins resting by the fence, deterministic per world segment.
  const seg = Math.floor(camX / 90);
  for (let i = 0; i < 5; i += 1) {
    const hash = Math.sin((seg + i) * 127.1) * 43758.5;
    const frac = hash - Math.floor(hash);
    const px = i * 300 + frac * 120 - ((camX * 0.8) % 90);
    if (px < -40 || px > VIEW.width + 40) continue;
    ctx.fillStyle = '#d35400';
    ellipse(ctx, px, GROUND_Y - 12, 20, 15);
    ctx.strokeStyle = '#a04000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, GROUND_Y - 12, 12, -0.6, 0.6);
    ctx.stroke();
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(px - 2, GROUND_Y - 32, 4, 8);
  }
}

// --- Barn interior: wooden planks, a hay loft, a hanging lantern --------
function drawBarnInterior(ctx, camX, t) {
  // Warm plank wall.
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.strokeStyle = 'rgba(40,18,6,0.5)';
  ctx.lineWidth = 2;
  const off = -((camX * 0.7) % 90);
  for (let x = off; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(0, 120, VIEW.width, 18);
  ctx.fillRect(0, 330, VIEW.width, 18);
  // Wood grain: short streaks, never full-width lines (those read as tiles).
  ctx.strokeStyle = 'rgba(60,28,8,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 16; i += 1) {
    const gx = (i * 173) % 1150;
    const gy = 30 + ((i * 53) % 560);
    const gl = 40 + ((i * 31) % 50);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + gl / 2, gy + 4, gx + gl, gy - 2);
    ctx.stroke();
  }
  // Hay loft with loose straw.
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(60, 60, 260, 70);
  ctx.fillStyle = '#d4a017';
  for (let i = 0; i < 26; i += 1) {
    const hx = 70 + ((i * 53) % 240);
    ctx.beginPath();
    ctx.moveTo(hx, 128);
    ctx.lineTo(hx + 6, 96 + ((i * 17) % 20));
    ctx.strokeStyle = i % 2 ? '#f1c40f' : '#b7950b';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Hanging lantern with a warm, flickering glow.
  const lx = VIEW.width - 220;
  const flick = 0.75 + Math.sin(t * 7) * 0.08 + Math.sin(t * 17) * 0.05;
  const glow = ctx.createRadialGradient(lx, 150, 8, lx, 150, 170);
  glow.addColorStop(0, `rgba(255,190,80,${0.4 * flick})`);
  glow.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(lx - 170, -20, 340, 340);
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(lx, 0);
  ctx.lineTo(lx, 120);
  ctx.stroke();
  ctx.fillStyle = '#2a1c10';
  roundRect(ctx, lx - 22, 118, 44, 58, 8);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ellipse(ctx, lx, 147, 13, 18);
}

// --- Kitchen interior: a real warm room, no sky --------------------------
function drawKitchenInterior(ctx, camX, t) {
  // Warm plaster wall above a wooden wainscot.
  ctx.fillStyle = '#e8cfa3';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.fillStyle = '#c98f4e';
  ctx.fillRect(0, GROUND_Y - 170, VIEW.width, 170);
  ctx.strokeStyle = 'rgba(90,50,16,0.45)';
  ctx.lineWidth = 2;
  const off = -((camX * 0.7) % 110);
  for (let x = off; x < VIEW.width; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 170);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Big window: the only sky in the room, dusk over an autumn tree.
  const wx = 150;
  const wy = 90;
  ctx.fillStyle = '#5d3a1f';
  roundRect(ctx, wx - 14, wy - 14, 268, 218, 10);
  ctx.fill();
  const dusk = ctx.createLinearGradient(0, wy, 0, wy + 190);
  dusk.addColorStop(0, '#e8833a');
  dusk.addColorStop(0.6, '#f7b733');
  dusk.addColorStop(1, '#fde8b0');
  ctx.fillStyle = dusk;
  ctx.fillRect(wx, wy, 240, 190);
  ctx.fillStyle = '#fff2c0';
  ellipse(ctx, wx + 185, wy + 42, 26, 26);
  ctx.fillStyle = '#7a3b12';
  ctx.fillRect(wx + 40, wy + 120, 10, 70);
  ctx.fillStyle = '#b4531f';
  ellipse(ctx, wx + 45, wy + 105, 52, 30);
  ellipse(ctx, wx + 12, wy + 122, 26, 18);
  ellipse(ctx, wx + 78, wy + 122, 26, 18);
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx + 120, wy);
  ctx.lineTo(wx + 120, wy + 190);
  ctx.moveTo(wx, wy + 95);
  ctx.lineTo(wx + 240, wy + 95);
  ctx.stroke();
  // Counter with jars and a cutting board.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(560, 420, 420, 26);
  ctx.fillStyle = '#6e4526';
  ctx.fillRect(560, 446, 420, 14);
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = '#d4a017';
    ctx.fillRect(590 + i * 90, 380, 34, 40);
    ctx.fillStyle = '#f1c40f';
    ctx.fillRect(590 + i * 90, 372, 34, 8);
  }
  ctx.fillStyle = '#f9e79f';
  ellipse(ctx, 930, 405, 30, 10);
  // Hanging pans on a rail.
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1040, 150);
  ctx.lineTo(1240, 150);
  ctx.stroke();
  for (let i = 0; i < 3; i += 1) {
    const px = 1080 + i * 70;
    ctx.fillStyle = '#2c2c34';
    ellipse(ctx, px, 190 + (i % 2) * 8, 24, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ellipse(ctx, px - 6, 184 + (i % 2) * 8, 8, 6);
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, 166 + (i % 2) * 8);
    ctx.lineTo(px, 150);
    ctx.stroke();
  }
  // Shelf with spice jars.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(1050, 300, 190, 12);
  const jarColors = ['#c0392b', '#27ae60', '#d35400'];
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = jarColors[i];
    ctx.fillRect(1065 + i * 60, 268, 30, 32);
  }
  // Warm lamp glow over the counter.
  const glow = ctx.createRadialGradient(760, 380, 10, 760, 380, 240);
  glow.addColorStop(0, 'rgba(255,205,110,0.22)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(520, 140, 480, 480);
}

// --- Ground: dirt with speckles outdoors, wood floor indoors --------------
function drawGround(ctx, stage, camX, t) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  if (stage.id === 'farmyard') {
    // Dirt speckles and grass tufts, deterministic per world segment.
    const seg = Math.floor(camX / 70);
    for (let i = 0; i < 26; i += 1) {
      const hash = Math.sin((seg * 31 + i * 17.3) * 12.9898) * 43758.5453;
      const frac = hash - Math.floor(hash);
      const px = (i * 97 + frac * 60) % (VIEW.width + 40) - 20;
      const py = GROUND_Y + 16 + ((i * 29) % 84);
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      ellipse(ctx, px, py, 3 + frac * 4, 2 + frac * 2);
    }
    ctx.strokeStyle = 'rgba(40,80,20,0.5)';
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
  } else {
    // Wood floorboards with grain.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let y = GROUND_Y + 26; y < VIEW.height; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    const off = -((camX * 0.9) % 140);
    for (let x = off; x < VIEW.width; x += 140) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, VIEW.height);
      ctx.stroke();
    }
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
  // Combo multiplier: a small gold pill under the HUD while the chain is hot.
  if (world.combo >= 3) {
    const mult = 1 + Math.min(world.combo - 1, 8) * 0.25;
    const label = `COMBO x${mult.toFixed(2).replace(/\.?0+$/, '')}  ·  ${world.combo} in a row`;
    ctx.fillStyle = 'rgba(40,16,4,0.72)';
    roundRect(ctx, 14, 76, 300, 38, 10);
    ctx.fill();
    text(ctx, label, 30, 95, 19, '#ffd166', 'left');
  }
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
  // Stage intro banner: slides down from the top, then fades away.
  if (world.stageBanner) {
    const b = world.stageBanner;
    const slideIn = Math.min(1, (2.4 - b.time) * 4);
    const fadeOut = Math.min(1, b.time / 0.6);
    const alpha = Math.min(slideIn, fadeOut);
    const by = 190 - (1 - slideIn) * 40;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(30,12,3,0.85)';
    roundRect(ctx, VIEW.width / 2 - 300, by, 600, 84, 14);
    ctx.fill();
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;
    roundRect(ctx, VIEW.width / 2 - 300, by, 600, 84, 14);
    ctx.stroke();
    text(ctx, b.label, VIEW.width / 2, by + 28, 30, '#ffd166', 'center');
    text(ctx, b.hint, VIEW.width / 2, by + 62, 18, '#fdebd0', 'center');
    ctx.restore();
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
  // Soft shadows under everything that stands on the ground.
  for (const bale of world.level.bales) {
    drawShadow(ctx, bale.x + bale.width / 2, GROUND_Y, bale.width * 0.55, 0);
  }
  for (const oven of world.level.ovens) {
    drawShadow(ctx, oven.x + oven.width / 2, GROUND_Y, oven.width * 0.6, 0);
  }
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
    drawShadow(ctx, knife.x + knife.width / 2, GROUND_Y, 26, 0);
    drawKnife(ctx, knife.x + knife.width / 2, GROUND_Y - knife.height / 2, 0.15, 1);
  }
  // Collectibles.
  for (const cob of world.level.corn) {
    if (!cob.taken) drawCorn(ctx, cob.x, cob.y, t, cob.bob);
  }
  for (const feather of world.level.feathers) {
    if (!feather.taken) drawFeather(ctx, feather.x, feather.y, t, feather.bob);
  }
  // Falling / thrown knives, with a telegraph for the ones still warning.
  for (const k of world.knives) {
    if (k.warn > 0) {
      // Pulsing red target ring on the ground + a warning triangle
      // above, so the landing spot is obvious before the blade drops.
      const pulse = 0.5 + Math.sin(t * 16) * 0.3;
      ctx.fillStyle = `rgba(192,57,43,${pulse})`;
      ellipse(ctx, k.x, GROUND_Y + 4, 26, 7);
      ctx.strokeStyle = `rgba(192,57,43,${0.6 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(k.x, k.y + 30);
      ctx.lineTo(k.x, GROUND_Y - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(k.x, k.y - 14);
      ctx.lineTo(k.x + 16, k.y + 14);
      ctx.lineTo(k.x - 16, k.y + 14);
      ctx.closePath();
      ctx.fill();
      text(ctx, '!', k.x, k.y + 2, 20, '#fff', 'center');
    }
    drawKnife(ctx, k.x, k.y, k.rot, k.thrown ? 1.1 : 1);
  }
  // Farmer, then turkey (turkey on top so it reads as the hero).
  const f = s.farmer;
  const running = f.mode === 'chase';
  drawShadow(ctx, f.x + f.width / 2, GROUND_Y, f.width * 0.6, 0);
  drawFarmer(ctx, f.x, f.y, f.width, f.height, f.facing, t + (running ? 2 : 0), f.mode, { windup: f.windup });
  // "!" alert bubble the moment the farmer spots the turkey — and
  // while he winds up a throw.
  if (f.spottedFlash > 0 || f.windup > 0) {
    const bx = f.x + f.width / 2;
    const by = f.y - 34 + Math.sin(t * 6) * 3;
    ctx.fillStyle = '#fff';
    ellipse(ctx, bx, by, 17, 17);
    ctx.fillStyle = '#c0392b';
    text(ctx, '!', bx, by + 1, 26, '#c0392b', 'center');
  }
  const tk = s.turkey;
  const moving = Math.abs(tk.vx) > 20;
  drawShadow(ctx, tk.x + tk.width / 2, GROUND_Y, tk.width * 0.55, GROUND_Y - (tk.y + tk.height));
  drawTurkey(ctx, tk.x, tk.y, tk.width, tk.height, tk.facing, t, {
    run: moving,
    hidden: tk.hidden,
    flash: tk.invuln > 0,
    airborne: !tk.onGround,
    lean: tk.lean,
    squashX: tk.squashX,
    squashY: tk.squashY,
  });
  // Particles on top of the actors: feathers, sparks, dust, leaves.
  drawParticles(ctx, world);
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

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ellipse(ctx, 0, 0, p.size, p.size * 0.5);
      ctx.restore();
    } else if (p.kind === 'spark') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - p.size, p.y);
      ctx.lineTo(p.x + p.size, p.y);
      ctx.moveTo(p.x, p.y - p.size);
      ctx.lineTo(p.x, p.y + p.size);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'dust') {
      ctx.save();
      ctx.globalAlpha = a * 0.7;
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size * 0.7);
      ctx.restore();
    } else if (p.kind === 'leaf') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = p.color;
      ellipse(ctx, 0, 0, p.size, p.size * 0.55);
      ctx.restore();
    } else if (p.kind === 'line') {
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - 22, p.y);
      ctx.lineTo(p.x + 22, p.y);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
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
  // Calm backdrop: no barn or trees behind the title panel.
  const stage = STAGES[0];
  drawBackground(ctx, stage, 0, t, { calm: true });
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
  text(ctx, 'Corn +10   Feather +25   Near-miss +5   Combo builds x2', VIEW.width / 2, 462, 20, '#fdebd0', 'center');
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.fillStyle = `rgba(241,196,15,${pulse})`;
  // Button wider than its label, with room to spare: the text used to
  // spill past both edges.
  roundRect(ctx, VIEW.width / 2 - 240, 508, 480, 60, 14);
  ctx.fill();
  text(ctx, 'CLICK or press ENTER to play', VIEW.width / 2, 538, 24, '#3b2503', 'center');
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
