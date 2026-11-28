// Gobble Dash — Turkey Run: everything drawn.
// Original canvas art only: the turkey, the farmer, the farmyard, the
// barn, the kitchen, the HUD and every screen, all painted with paths
// and arcs in one autumn palette. No images, no fonts from the network.
import { ESCAPE_X, GROUND_Y, LEVEL_LENGTH, OBJECTIVE_CORN, STAGES, VIEW, stageAt } from './config.js';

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
  const blink = opts && opts.blink;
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
  // A blinking eye: a shut lid line while the turkey blinks.
  if (blink) {
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, -69 - bob);
    ctx.lineTo(26, -69 - bob);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#000';
    ellipse(ctx, 23, -69 - bob, 2, 2.5);
  }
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
// fading as its owner jumps into the air. A slant stretches it
// sideways — the long dusk shadow of golden hour.
function drawShadow(ctx, x, groundY, width, heightAbove, slant) {
  const k = Math.max(0.25, 1 - heightAbove / 320);
  ctx.fillStyle = `rgba(20,8,2,${0.28 * k})`;
  const sx = x + (slant || 0) * k;
  ellipse(ctx, sx, groundY + 6, width * k * (slant ? 1.35 : 1), 7 * k + 2);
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
  } else if (stage.id === 'garden') {
    drawGarden(ctx, camX, t);
  } else if (stage.id === 'dining') {
    drawDiningRoom(ctx, camX, t);
  } else if (stage.id === 'backdoor') {
    drawBackDoor(ctx, camX, t);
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
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ellipse(ctx, cx + 34, 76 + i * 34, 38, 14);
  }
  // Thanksgiving bunting: a sagging string of autumn flags across the sky.
  if (!calm) {
    const bx = 100 - ((camX * 0.35) % (VIEW.width + 500));
    ctx.strokeStyle = '#5d3a1f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, 150);
    ctx.quadraticCurveTo(bx + 260, 210, bx + 520, 150);
    ctx.stroke();
    const flagColors = ['#c0392b', '#e67e22', '#f1c40f', '#7da23f'];
    for (let i = 0; i < 8; i += 1) {
      const fx = bx + 30 + i * 60;
      const fy = 150 + Math.sin((i / 7) * Math.PI) * 44;
      ctx.fillStyle = flagColors[i % flagColors.length];
      ctx.beginPath();
      ctx.moveTo(fx - 14, fy);
      ctx.lineTo(fx + 14, fy);
      ctx.lineTo(fx, fy + 26);
      ctx.closePath();
      ctx.fill();
    }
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
  // A WANTED poster: the farmer is looking for one particular turkey.
  const wx = 420 - ((camX * 0.4) % 500);
  ctx.fillStyle = '#f9f5ee';
  roundRect(ctx, wx, 200, 130, 170, 4);
  ctx.fill();
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 3;
  roundRect(ctx, wx, 200, 130, 170, 4);
  ctx.stroke();
  text(ctx, 'WANTED', wx + 65, 226, 22, '#c0392b', 'center');
  ctx.fillStyle = '#7b4b2a';
  ellipse(ctx, wx + 65, 280, 26, 26);
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, wx + 50, 258, 12, 14);
  ellipse(ctx, wx + 80, 258, 12, 14);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, wx + 65, 288, 8, 6);
  text(ctx, 'THE TURKEY', wx + 65, 322, 14, '#2c1a12', 'center');
  text(ctx, 'REWARD: DINNER', wx + 65, 344, 12, '#2c1a12', 'center');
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

// --- Garden: green lawn, hedges, flower beds, a dog kennel ------------
function drawGarden(ctx, camX, t) {
  // Sun and soft clouds.
  ctx.fillStyle = '#fff3b0';
  ellipse(ctx, VIEW.width - 150, 80, 42, 42);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 420 - camX * 0.2 + t * 5) % (VIEW.width + 300) + VIEW.width + 300) % (VIEW.width + 300) - 150;
    ellipse(ctx, cx, 64 + i * 40, 48, 16);
    ellipse(ctx, cx + 30, 70 + i * 40, 34, 12);
  }
  // Flower beds: rows of bright dots along the back.
  const flowerColors = ['#e74c3c', '#f1c40f', '#e67e22', '#af7ac5', '#ec7063'];
  for (let i = 0; i < 24; i += 1) {
    const fx = ((i * 173 - camX * 0.6) % (VIEW.width + 120) + VIEW.width + 120) % (VIEW.width + 120) - 60;
    const fy = GROUND_Y - 44 - ((i * 37) % 26);
    ctx.fillStyle = flowerColors[i % flowerColors.length];
    ellipse(ctx, fx, fy, 7, 7);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(fx - 1, fy + 4, 2, 10);
  }
  // Hedges: dark green rounded bushes along the back fence.
  for (let i = 0; i < 5; i += 1) {
    const hx = ((i * 300 - camX * 0.45) % (VIEW.width + 400) + VIEW.width + 400) % (VIEW.width + 400) - 200;
    ctx.fillStyle = '#2e7d32';
    ellipse(ctx, hx, GROUND_Y - 30, 90, 42);
    ellipse(ctx, hx - 60, GROUND_Y - 16, 55, 28);
    ellipse(ctx, hx + 60, GROUND_Y - 16, 55, 28);
    ctx.fillStyle = '#388e3c';
    ellipse(ctx, hx, GROUND_Y - 44, 60, 26);
  }
  // White picket fence in front of the hedges.
  ctx.fillStyle = '#f5f5f5';
  const start = -((camX * 0.8) % 70);
  for (let x = start; x < VIEW.width; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 52);
    ctx.lineTo(x + 5, GROUND_Y - 60);
    ctx.lineTo(x + 10, GROUND_Y - 52);
    ctx.lineTo(x + 10, GROUND_Y - 8);
    ctx.lineTo(x, GROUND_Y - 8);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, GROUND_Y - 26, VIEW.width, 5);
  // Dog kennel: a little wooden house with a bone sign.
  const kx = 300 - ((camX * 0.55) % (VIEW.width + 800));
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(kx, GROUND_Y - 96, 110, 96);
  ctx.fillStyle = '#6e4526';
  ctx.beginPath();
  ctx.moveTo(kx - 10, GROUND_Y - 96);
  ctx.lineTo(kx + 55, GROUND_Y - 140);
  ctx.lineTo(kx + 120, GROUND_Y - 96);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c1a12';
  ctx.beginPath();
  ctx.arc(kx + 55, GROUND_Y - 44, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(kx + 29, GROUND_Y - 44, 52, 44);
  text(ctx, 'DOG', kx + 55, GROUND_Y - 108, 16, '#fdebd0', 'center');
  // Stone path.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  for (let i = 0; i < 6; i += 1) {
    const px = ((i * 220 - camX * 0.9) % (VIEW.width + 200) + VIEW.width + 200) % (VIEW.width + 200) - 100;
    ellipse(ctx, px, GROUND_Y + 46, 34, 10);
  }
}

// --- Dining room: chandelier, long table, curtains, portraits ----------
function drawDiningRoom(ctx, camX, t) {
  // Deep plum wall above a gold wainscot.
  ctx.fillStyle = '#5d3a5e';
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, GROUND_Y - 150, VIEW.width, 10);
  ctx.fillStyle = '#4a2c3a';
  ctx.fillRect(0, GROUND_Y - 140, VIEW.width, 140);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  const off = -((camX * 0.7) % 130);
  for (let x = off; x < VIEW.width; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 140);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // Portraits in gold frames: stern farmer ancestors.
  for (let i = 0; i < 3; i += 1) {
    const px = 180 + i * 420 - ((camX * 0.25) % 90);
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, px, 60, 110, 130, 6);
    ctx.fill();
    ctx.fillStyle = '#7a5a3a';
    ctx.fillRect(px + 8, 68, 94, 114);
    ctx.fillStyle = '#f2c89b';
    ellipse(ctx, px + 55, 120, 22, 24);
    ctx.fillStyle = '#e8e8e8';
    ellipse(ctx, px + 55, 152, 26, 12);
    ctx.fillStyle = '#3b2a1a';
    ellipse(ctx, px + 55, 96, 24, 8);
  }
  // Red curtains at the edges.
  for (const cx of [30, VIEW.width - 30]) {
    ctx.fillStyle = '#922b21';
    ctx.beginPath();
    ctx.moveTo(cx - 34, 0);
    ctx.lineTo(cx + 34, 0);
    ctx.lineTo(cx + 22, GROUND_Y - 180);
    ctx.lineTo(cx - 22, GROUND_Y - 180);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(cx - 34, 0, 68, 12);
  }
  // Chandelier with warm candle glow.
  const chx = VIEW.width / 2;
  const flick = 0.7 + Math.sin(t * 6) * 0.1 + Math.sin(t * 15) * 0.06;
  const glow = ctx.createRadialGradient(chx, 120, 10, chx, 120, 220);
  glow.addColorStop(0, `rgba(255,205,110,${0.4 * flick})`);
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(chx - 220, -20, 440, 300);
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(chx, 0);
  ctx.lineTo(chx, 80);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, chx, 96, 90, 12);
  for (let i = -1; i <= 1; i += 1) {
    ctx.fillStyle = '#f9e79f';
    ctx.fillRect(chx + i * 52 - 4, 58, 8, 30);
    ctx.fillStyle = '#ff9f1c';
    ellipse(ctx, chx + i * 52, 52, 5, 9);
  }
  // The Thanksgiving table: white cloth, candles, dishes and a
  // cornucopia spilling fruit at the centre.
  ctx.fillStyle = '#f9f5ee';
  roundRect(ctx, 300, 430, 680, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(320, 464, 26, 148);
  ctx.fillRect(934, 464, 26, 148);
  for (let i = 0; i < 3; i += 1) {
    const cx = 400 + i * 220;
    ctx.fillStyle = '#f1c40f';
    ellipse(ctx, cx, 424, 16, 5);
    ctx.fillStyle = '#fff';
    ellipse(ctx, cx, 420, 4, 10);
    ctx.fillStyle = '#ff9f1c';
    ellipse(ctx, cx, 408, 4, 8);
  }
  // Dishes: a pie, a bowl of corn, a loaf of bread.
  ctx.fillStyle = '#d35400';
  ellipse(ctx, 560, 424, 34, 10);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 640, 424, 22, 9);
  ctx.fillStyle = '#a4713a';
  ellipse(ctx, 740, 424, 30, 12);
  // Cornucopia: a golden horn spilling apples and grapes.
  ctx.save();
  ctx.translate(840, 418);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.quadraticCurveTo(0, -22, 40, -6);
  ctx.quadraticCurveTo(0, 12, -34, 0);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 872, 408, 8, 8);
  ellipse(ctx, 884, 416, 7, 7);
  ctx.fillStyle = '#8e44ad';
  ellipse(ctx, 862, 420, 6, 6);
  ellipse(ctx, 876, 424, 6, 6);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 890, 406, 7, 7);
}

// --- The farmer's dog ------------------------------------------------------
function drawDog(ctx, x, y, w, h, facing, t, running) {
  const phase = t * (running ? 14 : 5);
  const legSwing = Math.sin(phase);
  const bob = running ? Math.abs(Math.cos(phase)) * 2 : Math.sin(t * 2) * 1;
  ctx.save();
  ctx.translate(x + w / 2, y + h);
  ctx.scale(facing, 1);
  ctx.translate(0, -bob);
  // Tail, wagging hard.
  ctx.strokeStyle = '#6e421f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.quadraticCurveTo(-36, -44 + Math.sin(t * 10) * 6, -30, -52);
  ctx.stroke();
  // Legs, scrabbling when it runs.
  ctx.strokeStyle = '#5d3a1f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(-12 + legSwing * 8, -1);
  ctx.moveTo(12, -16);
  ctx.lineTo(12 - legSwing * 8, -1);
  ctx.moveTo(-4, -16);
  ctx.lineTo(-4 - legSwing * 7, -1);
  ctx.moveTo(4, -16);
  ctx.lineTo(4 + legSwing * 7, -1);
  ctx.stroke();
  // Body: a brown barrel with a darker back.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 0, -24, 30, 16);
  ctx.fillStyle = '#6e421f';
  ellipse(ctx, -2, -30, 26, 10);
  // Head with floppy ears, a wet nose and a tongue.
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 28, -36, 14, 12);
  ctx.fillStyle = '#6e421f';
  ellipse(ctx, 20, -38, 6, 12);
  ellipse(ctx, 24, -44, 6, 10);
  ctx.fillStyle = '#2c1a12';
  ellipse(ctx, 41, -38, 4, 3);
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(36, -30, 5, 8 + Math.sin(t * 8) * 2);
  ctx.fillStyle = '#000';
  ellipse(ctx, 30, -40, 2, 2.5);
  // Red collar.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -28);
  ctx.lineTo(16, -42);
  ctx.stroke();
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 16, -26, 3, 3);
  ctx.restore();
}

function drawRollingPin(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#c98f4e';
  roundRect(ctx, -34, -9, 68, 18, 9);
  ctx.fill();
  ctx.fillStyle = '#a4713a';
  roundRect(ctx, -46, -5, 14, 10, 5);
  ctx.fill();
  roundRect(ctx, 32, -5, 14, 10, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,50,16,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -4);
  ctx.lineTo(30, -4);
  ctx.moveTo(-30, 4);
  ctx.lineTo(30, 4);
  ctx.stroke();
  ctx.restore();
}

function drawHotPan(ctx, x, y, w, hot, t) {
  if (hot) {
    const flicker = 0.3 + Math.sin(t * 10) * 0.08;
    const glow = ctx.createRadialGradient(x + w / 2, y + 10, 6, x + w / 2, y + 10, 130);
    glow.addColorStop(0, `rgba(255,159,28,${flicker})`);
    glow.addColorStop(1, 'rgba(255,159,28,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, y - 90, w + 180, 160);
    ctx.fillStyle = '#ff9f1c';
    for (let i = 0; i < 3; i += 1) {
      const fx = x + 18 + i * 26 + Math.sin(t * 11 + i * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(fx, y + 8);
      ctx.quadraticCurveTo(fx - 7, y - 12, fx, y - 22 + Math.sin(t * 12 + i) * 3);
      ctx.quadraticCurveTo(fx + 7, y - 12, fx, y + 8);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#2c2c34';
  ellipse(ctx, x + w / 2, y + 8, w / 2, 12);
  ctx.fillStyle = '#3d3d46';
  ellipse(ctx, x + w / 2, y + 4, w / 2 - 6, 9);
  ctx.fillStyle = '#1d1d22';
  ctx.fillRect(x + w + 2, y - 2, 30, 8);
  if (hot) {
    ctx.fillStyle = '#ff6b1a';
    ellipse(ctx, x + w / 2, y + 4, w / 2 - 12, 6);
  }
}

function drawGravy(ctx, x, y, w) {
  ctx.fillStyle = 'rgba(120,72,30,0.75)';
  ellipse(ctx, x + w / 2, y, w / 2, 10);
  ctx.fillStyle = 'rgba(255,220,150,0.35)';
  ellipse(ctx, x + w / 2 - 14, y - 3, w / 4, 4);
  ctx.fillStyle = 'rgba(90,50,16,0.6)';
  ellipse(ctx, x + w / 2 + 20, y + 2, 8, 3);
  ellipse(ctx, x + w / 2 - 30, y + 3, 6, 2);
}

function drawPie(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(-0.15);
  // A golden slice of pumpkin pie with a cream dollop.
  ctx.fillStyle = '#d35400';
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(20, 12);
  ctx.lineTo(-20, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a4713a';
  ctx.beginPath();
  ctx.moveTo(-20, 12);
  ctx.lineTo(20, 12);
  ctx.lineTo(16, 18);
  ctx.lineTo(-16, 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ellipse(ctx, -2, -10, 7, 6);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 8, 2, 3, 3);
  ctx.restore();
}

function drawCrate(ctx, x, y, w, h) {
  ctx.fillStyle = '#a4713a';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#6e4526';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(110,69,38,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y + h / 3);
  ctx.lineTo(x + w, y + h / 3);
  ctx.moveTo(x, y + (2 * h) / 3);
  ctx.lineTo(x + w, y + (2 * h) / 3);
  ctx.stroke();
}

// --- Back door: night, moonlight, the lit door to freedom -------------
function drawBackDoor(ctx, camX, t) {
  // Stars.
  ctx.fillStyle = '#fff';
  for (let i = 0; i < 40; i += 1) {
    const sx = ((i * 173 + 40) % (VIEW.width + 60)) - 30;
    const sy = 20 + ((i * 67) % 200);
    const tw = 0.4 + Math.sin(t * 2 + i) * 0.3;
    ctx.globalAlpha = Math.max(0.15, tw);
    ellipse(ctx, sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Big harvest moon.
  const mx = VIEW.width - 220;
  ctx.fillStyle = '#f9e79f';
  ellipse(ctx, mx, 110, 58, 58);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, mx - 18, 96, 10, 10);
  ellipse(ctx, mx + 14, 128, 8, 8);
  ellipse(ctx, mx + 8, 88, 6, 6);
  const moonGlow = ctx.createRadialGradient(mx, 110, 20, mx, 110, 180);
  moonGlow.addColorStop(0, 'rgba(249,231,159,0.25)');
  moonGlow.addColorStop(1, 'rgba(249,231,159,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(mx - 180, -70, 360, 360);
  // The house wall with the lit back door.
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(0, 120, VIEW.width, GROUND_Y - 120);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 60; x < VIEW.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x, GROUND_Y);
    ctx.stroke();
  }
  // A warm window: someone is still awake inside.
  ctx.fillStyle = '#f1c40f';
  roundRect(ctx, 180, 220, 130, 150, 8);
  ctx.fill();
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(245, 220);
  ctx.lineTo(245, 370);
  ctx.moveTo(180, 295);
  ctx.lineTo(310, 295);
  ctx.stroke();
  // Fireflies drifting over the yard.
  for (let i = 0; i < 8; i += 1) {
    const fx = ((i * 157 - camX * 0.3) % (VIEW.width + 100) + VIEW.width + 100) % (VIEW.width + 100) - 50;
    const fy = 380 + Math.sin(t * 1.5 + i * 2) * 40 + (i % 3) * 50;
    ctx.fillStyle = `rgba(190,255,120,${0.5 + Math.sin(t * 3 + i) * 0.4})`;
    ellipse(ctx, fx, fy, 4, 4);
  }
  // Bushes along the wall.
  ctx.fillStyle = '#1e3d24';
  for (let i = 0; i < 6; i += 1) {
    const bx = ((i * 260 - camX * 0.5) % (VIEW.width + 300) + VIEW.width + 300) % (VIEW.width + 300) - 150;
    ellipse(ctx, bx, GROUND_Y - 18, 90, 34);
    ellipse(ctx, bx + 60, GROUND_Y - 10, 60, 22);
  }
  // A stone path to the door.
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let i = 0; i < 5; i += 1) {
    const px = ((i * 240 - camX * 0.9) % (VIEW.width + 200) + VIEW.width + 200) % (VIEW.width + 200) - 100;
    ellipse(ctx, px, GROUND_Y + 52, 36, 10);
  }
}

function drawFence(ctx, x, y, w, h) {
  // A low hay fence: two rails and pickets, built to be jumped.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x, y + 6, w, 8);
  ctx.fillRect(x, y + h - 12, w, 8);
  ctx.fillStyle = '#a4713a';
  for (let i = 0; i < 4; i += 1) {
    const px = x + 4 + i * ((w - 8) / 3);
    ctx.fillRect(px, y, 8, h);
  }
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, x + w / 2, y - 8, 10, 4);
}

function drawTrap(ctx, x, y, state, warn, t) {
  // A mousetrap: wooden base, a steel bar, and jaws that snap.
  ctx.fillStyle = '#a4713a';
  roundRect(ctx, x - 26, y - 6, 52, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#8a8a8a';
  if (state === 'warn') {
    // Jaws wide open, trembling — half a second to step away.
    const tremble = Math.sin(t * 40) * 2;
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.rotate(-0.9);
    ctx.fillRect(-2, -22 + tremble, 4, 22);
    ctx.restore();
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, x, y - 26, 8, 5);
  } else if (state === 'snapped') {
    ctx.fillRect(x - 20, y - 10, 40, 4);
  } else {
    // Armed: the bar rests back, a crumb of cheese as bait.
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.rotate(0.5);
    ctx.fillRect(-2, -16, 4, 16);
    ctx.restore();
    ctx.fillStyle = '#f1c40f';
    ellipse(ctx, x + 12, y - 8, 5, 4);
  }
}

function drawScarecrow(ctx, x, y, boo, t) {
  // A straw scarecrow on a cross post; when it boos, its arms flap.
  const flap = boo > 0 ? Math.sin(t * 18) * 0.5 : 0;
  ctx.strokeStyle = '#6e4526';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y - 110);
  ctx.lineTo(x, y);
  ctx.moveTo(x - 40, y - 84);
  ctx.lineTo(x + 40, y - 84);
  ctx.stroke();
  // Shirt and flapping arms.
  ctx.save();
  ctx.translate(x, y - 84);
  ctx.rotate(flap);
  ctx.strokeStyle = '#2e86c1';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-40, 0);
  ctx.lineTo(40, 0);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#2e86c1';
  roundRect(ctx, x - 22, y - 100, 44, 60, 6);
  ctx.fill();
  // Straw head with a hat and a stitched smile.
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, x, y - 118, 16, 16);
  ctx.fillStyle = '#6e4526';
  ellipse(ctx, x, y - 130, 22, 6);
  ctx.fillRect(x - 6, y - 146, 12, 18);
  ctx.fillStyle = '#2c1a12';
  ellipse(ctx, x - 6, y - 120, 2, 2);
  ellipse(ctx, x + 6, y - 120, 2, 2);
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 114, 7, 0.2, Math.PI - 0.2);
  ctx.stroke();
  if (boo > 0) {
    // A startled "BOO!" bubble.
    ctx.fillStyle = '#fff';
    ellipse(ctx, x + 44, y - 158, 24, 16);
    ctx.fillStyle = '#c0392b';
    text(ctx, 'BOO!', x + 44, y - 154, 16, '#c0392b', 'center');
  }
  // A couple of crows circling above.
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 3;
  const cx = x + Math.sin(t * 0.8) * 50;
  ctx.beginPath();
  ctx.moveTo(cx - 14, y - 180 + Math.sin(t * 2) * 8);
  ctx.quadraticCurveTo(cx, y - 190 + Math.sin(t * 2) * 8, cx + 14, y - 180 + Math.sin(t * 2) * 8);
  ctx.stroke();
}

function drawBarrel(ctx, x, y, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, 0, 0, 28, 34);
  ctx.fillStyle = '#a4713a';
  ellipse(ctx, 0, -6, 26, 30);
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, -14, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, 14, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSwingPan(ctx, x, pivotY, headX, headY) {
  // The chain from the beam to the pan head.
  ctx.strokeStyle = '#3b2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, pivotY);
  ctx.lineTo(headX, headY);
  ctx.stroke();
  ctx.fillStyle = '#2c2c34';
  ellipse(ctx, headX, headY, 30, 10);
  ctx.fillStyle = '#3d3d46';
  ellipse(ctx, headX, headY - 3, 24, 7);
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, headX, headY - 14, 4, 4);
}

// Golden corn: a glowing gold cob — the GOLD RUSH pickup.
function drawGoldCorn(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  const glow = 0.5 + Math.sin(t * 5) * 0.3;
  const grad = ctx.createRadialGradient(x, yy, 4, x, yy, 46);
  grad.addColorStop(0, `rgba(255,215,0,${glow})`);
  grad.addColorStop(1, 'rgba(255,215,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - 46, yy - 46, 92, 92);
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(-0.25);
  ctx.fillStyle = '#ffd700';
  ellipse(ctx, 0, 0, 10, 17);
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 5, -15);
    ctx.lineTo(i * 5, 15);
    ctx.stroke();
  }
  ctx.fillStyle = '#27ae60';
  ctx.beginPath();
  ctx.moveTo(-6, 13);
  ctx.lineTo(0, 25);
  ctx.lineTo(6, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  text(ctx, 'x2', 0, -24, 13, '#fff3b0', 'center');
  ctx.restore();
}

// Pocket watch: a golden watch on a chain — time slows while it ticks.
function drawWatch(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  const glow = 0.45 + Math.sin(t * 4) * 0.25;
  const grad = ctx.createRadialGradient(x, yy, 4, x, yy, 42);
  grad.addColorStop(0, `rgba(126,224,255,${glow})`);
  grad.addColorStop(1, 'rgba(126,224,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - 42, yy - 42, 84, 84);
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(Math.sin(t * 2) * 0.1);
  // The chain, looped above the case.
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -22, 7, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ellipse(ctx, 0, 0, 16, 16);
  ctx.fillStyle = '#f9f5ee';
  ellipse(ctx, 0, 0, 12, 12);
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -8);
  ctx.moveTo(0, 0);
  ctx.lineTo(7, 3);
  ctx.stroke();
  ctx.fillStyle = '#2c1a12';
  ellipse(ctx, 0, 0, 2, 2);
  ctx.restore();
}

// A falling pot: a dark iron pot with a lid, swinging slightly as it drops.
function drawPot(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#2c2c34';
  ellipse(ctx, 0, 0, 26, 18);
  ctx.fillStyle = '#3d3d46';
  ellipse(ctx, 0, -6, 22, 10);
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 0, -12, 4, 4);
  ctx.fillStyle = '#1d1d22';
  ctx.fillRect(-34, -4, 10, 6);
  ctx.fillRect(24, -4, 10, 6);
  ctx.restore();
}

function drawGoldenFeather(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  const glow = 0.5 + Math.sin(t * 5) * 0.3;
  const grad = ctx.createRadialGradient(x, yy, 4, x, yy, 44);
  grad.addColorStop(0, `rgba(255,215,0,${glow})`);
  grad.addColorStop(1, 'rgba(255,215,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - 44, yy - 44, 88, 88);
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(-0.5 + Math.sin(t * 2) * 0.15);
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath();
  ctx.ellipse(0, -4, 5, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.restore();
}

function drawPepperShoes(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  ctx.save();
  ctx.translate(x, yy);
  ctx.rotate(Math.sin(t * 2) * 0.1);
  // Two little red shoes with white laces — speed in a pair.
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, -12, 0, 12, 7);
  ellipse(ctx, 12, 0, 12, 7);
  ctx.fillStyle = '#922b21';
  ctx.fillRect(-22, -2, 20, 5);
  ctx.fillRect(2, -2, 20, 5);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-14, -8, 3, 6);
  ctx.fillRect(-8, -8, 3, 6);
  ctx.fillRect(6, -8, 3, 6);
  ctx.fillRect(12, -8, 3, 6);
  ctx.fillStyle = '#f1c40f';
  ellipse(ctx, 0, -12, 4, 4);
  ctx.restore();
}

function drawMagnet(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  ctx.save();
  ctx.translate(x, yy);
  // A red horseshoe magnet, humming with pull.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -4, 14, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-14, 10);
  ctx.moveTo(14, -4);
  ctx.lineTo(14, 10);
  ctx.stroke();
  ctx.strokeStyle = '#f5f5f5';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(-14, 10);
  ctx.moveTo(14, 6);
  ctx.lineTo(14, 10);
  ctx.stroke();
  ctx.fillStyle = '#f1c40f';
  for (let i = 0; i < 3; i += 1) {
    const sx = -24 + i * 24 + Math.sin(t * 4 + i) * 3;
    ellipse(ctx, sx, -30, 3, 3);
  }
  ctx.restore();
}

function drawHeartPickup(ctx, x, y, t, bob) {
  const yy = y + Math.sin(t * 3 + bob) * 3;
  const pulse = 1 + Math.sin(t * 5) * 0.12;
  ctx.save();
  ctx.translate(x, yy);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(-18, -4, -10, -18, 0, -8);
  ctx.bezierCurveTo(10, -18, 18, -4, 0, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ellipse(ctx, -6, -8, 4, 3);
  ctx.restore();
}

function drawGate(ctx, x, stageLabel, cornGot, cornNeed, t) {
  // A stage door: a wooden gate with a lock until the corn objective
  // is met, then it stands open and glowing.
  const open = cornGot >= cornNeed;
  ctx.fillStyle = '#5d3a1f';
  ctx.fillRect(x - 8, GROUND_Y - 190, 16, 190);
  ctx.fillRect(x + 56, GROUND_Y - 190, 16, 190);
  if (open) {
    const glow = 0.5 + Math.sin(t * 3) * 0.25;
    ctx.fillStyle = `rgba(126,224,129,${glow})`;
    roundRect(ctx, x, GROUND_Y - 180, 56, 180, 8);
    ctx.fill();
    ctx.fillStyle = '#1e5c2a';
    text(ctx, 'OPEN', x + 28, GROUND_Y - 96, 18, '#1e5c2a', 'center');
  } else {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(x, GROUND_Y - 180, 56, 180);
    ctx.strokeStyle = '#5d3a1f';
    ctx.lineWidth = 3;
    for (let yy = GROUND_Y - 160; yy < GROUND_Y - 20; yy += 30) {
      ctx.beginPath();
      ctx.moveTo(x, yy);
      ctx.lineTo(x + 56, yy);
      ctx.stroke();
    }
    // A padlock and the corn count.
    ctx.fillStyle = '#f1c40f';
    roundRect(ctx, x + 16, GROUND_Y - 110, 24, 20, 4);
    ctx.fill();
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 28, GROUND_Y - 110, 8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    text(ctx, `${cornGot}/${cornNeed}`, x + 28, GROUND_Y - 60, 18, '#fff', 'center');
    text(ctx, 'CORN', x + 28, GROUND_Y - 40, 12, '#ffd166', 'center');
  }
  text(ctx, stageLabel, x + 28, GROUND_Y - 204, 16, '#fdebd0', 'center');
}

// --- Ground: dirt with speckles outdoors, wood floor indoors --------------
function drawGround(ctx, stage, camX, t) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  if (stage.id === 'farmyard' || stage.id === 'garden') {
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
  } else if (stage.id === 'backdoor') {
    // Night yard: dark stone slabs.
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    const off = -((camX * 0.9) % 180);
    for (let x = off; x < VIEW.width; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x + 30, VIEW.height);
      ctx.stroke();
    }
    for (let y = GROUND_Y + 36; y < VIEW.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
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
  roundRect(ctx, 14, 12, 660, 52, 12);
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
  // Pumpkin-pie shield: a gold shield badge while it holds.
  if (state.turkey.shield) {
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.moveTo(516, 26);
    ctx.lineTo(534, 26);
    ctx.lineTo(534, 40);
    ctx.quadraticCurveTo(534, 50, 525, 54);
    ctx.quadraticCurveTo(516, 50, 516, 40);
    ctx.closePath();
    ctx.fill();
    text(ctx, 'SHIELD', 544, 38, 16, '#ffd166', 'left');
  }
  // Sprint meter: a green bar under the HUD; dashing drains it.
  const sprintFrac = state.turkey.sprint / 100;
  ctx.fillStyle = 'rgba(40,16,4,0.72)';
  roundRect(ctx, 14, 122, 200, 18, 8);
  ctx.fill();
  ctx.fillStyle = sprintFrac > 0.35 ? '#7ee081' : '#e74c3c';
  roundRect(ctx, 18, 126, Math.max(2, 192 * sprintFrac), 10, 5);
  ctx.fill();
  text(ctx, 'SPRINT', 222, 134, 14, '#fdebd0', 'left');
  // Stage objective: corn collected toward the door.
  const cornGot = world.stageCorn[state.stage];
  text(ctx, `Corn ${cornGot}/5 — open the door`, 14, 162, 18, cornGot >= 5 ? '#7ee081' : '#ffd166', 'left');
  // Active power-up icons with their remaining seconds.
  let iconX = 330;
  const tk = state.turkey;
  const drawPowerIcon = (kind, secs) => {
    ctx.fillStyle = 'rgba(40,16,4,0.72)';
    roundRect(ctx, iconX, 76, 64, 38, 10);
    ctx.fill();
    if (kind === 'gold') {
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.ellipse(iconX + 18, 95, 7, 12, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'pepper') {
      ctx.fillStyle = '#c0392b';
      ellipse(ctx, iconX + 18, 97, 10, 6);
    } else if (kind === 'magnet') {
      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(iconX + 18, 97, 9, Math.PI, 0);
      ctx.stroke();
    } else if (kind === 'rush') {
      ctx.fillStyle = '#ffd700';
      text(ctx, 'x2', iconX + 18, 97, 20, '#ffd700', 'center');
    } else if (kind === 'watch') {
      ctx.fillStyle = '#7ee0ff';
      ctx.beginPath();
      ctx.ellipse(iconX + 18, 95, 10, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2c1a12';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(iconX + 18, 95);
      ctx.lineTo(iconX + 18, 88);
      ctx.moveTo(iconX + 18, 95);
      ctx.lineTo(iconX + 24, 97);
      ctx.stroke();
    }
    text(ctx, `${Math.ceil(secs)}s`, iconX + 36, 99, 16, '#fff', 'left');
    iconX += 72;
  };
  if (tk.goldTime > 0) drawPowerIcon('gold', tk.goldTime);
  if (tk.pepperTime > 0) drawPowerIcon('pepper', tk.pepperTime);
  if (tk.magnetTime > 0) drawPowerIcon('magnet', tk.magnetTime);
  if (tk.goldRushTime > 0) drawPowerIcon('rush', tk.goldRushTime);
  if (world.slowmo > 0) drawPowerIcon('watch', world.slowmo);
  // Farmer alert meter: calm green, suspicious amber, chasing red.
  const alert = world.alert;
  const alertLabel = alert >= 100 ? 'SPOTTED!' : alert >= 50 ? 'SUSPICIOUS' : 'CALM';
  const alertColor = alert >= 100 ? '#e74c3c' : alert >= 50 ? '#f1c40f' : '#7ee081';
  ctx.fillStyle = 'rgba(40,16,4,0.72)';
  roundRect(ctx, VIEW.width - 330, 76, 316, 26, 8);
  ctx.fill();
  if (alert > 2) {
    ctx.fillStyle = alertColor;
    roundRect(ctx, VIEW.width - 322, 80, Math.max(2, 300 * (alert / 100)), 18, 6);
    ctx.fill();
  }
  text(ctx, `ALERT ${alertLabel}`, VIEW.width - 30, 111, 14, alertColor, 'right');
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
  // Farmer alert — hidden once the run is over, so the end screen
  // stands clean.
  const f = state.farmer;
  if (!state.over && (f.mode === 'chase' || f.spottedFlash > 0)) {
    const blink = Math.floor(t * 6) % 2 === 0;
    ctx.fillStyle = blink ? '#c0392b' : '#e74c3c';
    roundRect(ctx, VIEW.width / 2 - 130, 76, 260, 44, 10);
    ctx.fill();
    text(ctx, 'SPOTTED! RUN!', VIEW.width / 2, 98, 26, '#fff', 'center');
  } else if (!state.over && f.mode === 'search') {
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
    roundRect(ctx, VIEW.width / 2 - 300, by, 600, 106, 14);
    ctx.fill();
    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 2;
    roundRect(ctx, VIEW.width / 2 - 300, by, 600, 106, 14);
    ctx.stroke();
    text(ctx, b.label, VIEW.width / 2, by + 28, 30, '#ffd166', 'center');
    text(ctx, b.hint, VIEW.width / 2, by + 60, 18, '#fdebd0', 'center');
    if (b.obj) text(ctx, b.obj, VIEW.width / 2, by + 88, 16, '#7ee081', 'center');
    ctx.restore();
  }
  // Progress bar: six stage markers along the bottom, with the turkey
  // and the farmer as dots on the run.
  const barX0 = 200;
  const barX1 = 1080;
  const barY = 696;
  ctx.fillStyle = 'rgba(40,16,4,0.72)';
  roundRect(ctx, barX0 - 90, barY - 14, barX1 - barX0 + 180, 28, 10);
  ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(barX0, barY);
  ctx.lineTo(barX1, barY);
  ctx.stroke();
  for (let i = 0; i < 6; i += 1) {
    const mx = barX0 + ((barX1 - barX0) * i) / 5;
    ctx.fillStyle = '#f1c40f';
    ellipse(ctx, mx, barY, 4, 4);
  }
  text(ctx, 'START', barX0 - 66, barY + 1, 13, '#fdebd0', 'left');
  text(ctx, 'FREEDOM', barX1 + 8, barY + 1, 13, '#7ee081', 'left');
  const turkeyDotX = barX0 + ((barX1 - barX0) * state.turkey.x) / LEVEL_LENGTH;
  const farmerDotX = barX0 + ((barX1 - barX0) * state.farmer.x) / LEVEL_LENGTH;
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, farmerDotX, barY, 6, 6);
  ctx.fillStyle = '#ffd166';
  ellipse(ctx, turkeyDotX, barY, 7, 7);
  ctx.strokeStyle = '#3b2503';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(turkeyDotX, barY, 7, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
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

// Floating score text: rising gold numbers where points were won.
function drawFloaters(ctx, world) {
  for (const fl of world.floaters) {
    const a = Math.max(0, fl.life / fl.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    outlineText(ctx, fl.label, fl.x, fl.y, 22, fl.color, 'center');
    ctx.restore();
  }
}

// Dynamic lighting, painted over the world in screen space: a
// vignette per stage, sun rays at golden hour, moonlight at the back
// door, and coloured edge glows while a rush, a slow-mo or a boss
// sprint is running.
function drawLighting(ctx, stage, t, world) {
  // Vignette: darkened corners so the centre of the frame glows.
  const vig = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 260, VIEW.width / 2, VIEW.height / 2, 760);
  const vigStrength = stage.id === 'backdoor' || stage.id === 'dining' ? 0.42 : 0.26;
  vig.addColorStop(0, 'rgba(10,6,2,0)');
  vig.addColorStop(1, `rgba(10,6,2,${vigStrength})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  if (stage.id === 'farmyard') {
    // Golden-hour sun rays from the top right.
    ctx.save();
    ctx.globalAlpha = 0.07 + Math.sin(t * 0.7) * 0.015;
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 3; i += 1) {
      const x0 = VIEW.width - 260 + i * 180;
      ctx.beginPath();
      ctx.moveTo(x0, -20);
      ctx.lineTo(x0 + 130, -20);
      ctx.lineTo(x0 - 160, VIEW.height);
      ctx.lineTo(x0 - 290, VIEW.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (stage.id === 'barn') {
    // Light shafts down from the loft windows.
    ctx.save();
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = '#ffe9a8';
    for (let i = 0; i < 2; i += 1) {
      const x0 = 240 + i * 560;
      ctx.beginPath();
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + 90, 0);
      ctx.lineTo(x0 + 220, GROUND_Y);
      ctx.lineTo(x0 + 130, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  } else if (stage.id === 'backdoor') {
    // Cold moonlight pooling from the top right.
    const moon = ctx.createRadialGradient(VIEW.width - 220, 110, 20, VIEW.width - 220, 110, 420);
    moon.addColorStop(0, 'rgba(180,210,255,0.16)');
    moon.addColorStop(1, 'rgba(180,210,255,0)');
    ctx.fillStyle = moon;
    ctx.fillRect(VIEW.width - 640, -60, 640, 520);
  } else if (stage.id === 'dining') {
    // Warm candlelight pooling under the chandelier.
    const ch = ctx.createRadialGradient(VIEW.width / 2, 120, 10, VIEW.width / 2, 120, 380);
    ch.addColorStop(0, 'rgba(255,205,110,0.14)');
    ch.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = ch;
    ctx.fillRect(VIEW.width / 2 - 380, -40, 760, 420);
  }
  // Edge glows for the big moments: gold for a GOLD RUSH, cool blue
  // for slow motion, red while the boss is sprinting.
  const tk = world.state.turkey;
  const f = world.state.farmer;
  const edge = (color, strength) => {
    const g = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, 300, VIEW.width / 2, VIEW.height / 2, 780);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, color.replace('A', String(strength)));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  };
  if (tk.goldRushTime > 0) edge('rgba(255,215,0,A)', 0.3 + Math.sin(t * 6) * 0.1);
  if (world.slowmo > 0) edge('rgba(126,224,255,A)', 0.3);
  if (f.bossSprint > 0) edge('rgba(231,76,60,A)', 0.4 + Math.sin(t * 12) * 0.12);
}

export function drawWorld(ctx, world, camX, t) {
  const s = world.state;
  const stage = stageAt(s.turkey.x);
  // Golden hour stretches every shadow sideways in the farmyard.
  const dusk = stage.id === 'farmyard' ? 18 : 0;
  drawBackground(ctx, stage, camX, t);
  ctx.save();
  ctx.translate(-camX, 0);
  // Escape door at the end of the back yard.
  drawDoor(ctx, ESCAPE_X, t);
  // Stage gates: a wooden door at the end of every stage but the last.
  for (let i = 0; i < STAGES.length - 1; i += 1) {
    const gx = STAGES[i].to - 60;
    if (gx > camX - 120 && gx < camX + VIEW.width + 120) {
      drawGate(ctx, gx, STAGES[i + 1].name, world.stageCorn[i], OBJECTIVE_CORN, t);
    }
  }
  // Soft shadows under everything that stands on the ground.
  for (const bale of world.level.bales) {
    drawShadow(ctx, bale.x + bale.width / 2, GROUND_Y, bale.width * 0.55, 0);
  }
  for (const oven of world.level.ovens) {
    drawShadow(ctx, oven.x + oven.width / 2, GROUND_Y, oven.width * 0.6, 0);
  }
  // Hay bales outdoors, wooden crates indoors (drawn behind the
  // turkey when it hides).
  for (const bale of world.level.bales) {
    if (bale.kind === 'crate') drawCrate(ctx, bale.x, GROUND_Y - bale.height, bale.width, bale.height);
    else drawHayBale(ctx, bale.x, GROUND_Y - bale.height, bale.width, bale.height);
  }
  // Ovens.
  for (const oven of world.level.ovens) {
    drawOven(ctx, oven.x, GROUND_Y - 150, oven.width, oven.hot, t);
  }
  // Hot pans.
  for (const pan of world.level.pans) {
    drawHotPan(ctx, pan.x, GROUND_Y - 14, pan.width, pan.hot, t);
  }
  // Gravy puddles.
  for (const puddle of world.level.puddles) {
    drawGravy(ctx, puddle.x, GROUND_Y, puddle.width);
  }
  // Hay fences to jump.
  for (const fence of world.level.fences) {
    drawFence(ctx, fence.x, GROUND_Y - fence.height, fence.width, fence.height);
  }
  // Mousetraps on the floor.
  for (const trap of world.level.traps) {
    drawTrap(ctx, trap.x, GROUND_Y, trap.state, trap.warn, t);
  }
  // Scarecrows standing guard.
  for (const sc of world.level.scarecrows) {
    drawScarecrow(ctx, sc.x, GROUND_Y, sc.boo, t);
  }
  // Pans swinging from the beams.
  for (const sp of world.level.swingPans) {
    drawSwingPan(ctx, sp.x, sp.pivotY, sp.headX, sp.headY);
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
  // Pumpkin-pie slices: the shield pickup.
  for (const pie of world.level.pies) {
    if (!pie.taken) drawPie(ctx, pie.x, pie.y, t, pie.bob);
  }
  // The power-ups: golden feather, pepper shoes, corn magnet, hearts.
  for (const gf of world.level.goldFeathers) {
    if (!gf.taken) drawGoldenFeather(ctx, gf.x, gf.y, t, gf.bob);
  }
  for (const ps of world.level.pepperShoes) {
    if (!ps.taken) drawPepperShoes(ctx, ps.x, ps.y, t, ps.bob);
  }
  for (const mg of world.level.magnets) {
    if (!mg.taken) drawMagnet(ctx, mg.x, mg.y, t, mg.bob);
  }
  for (const heart of world.level.hearts) {
    if (!heart.taken) drawHeartPickup(ctx, heart.x, heart.y, t, heart.bob);
  }
  // Golden corn and pocket watches: the two new pickups.
  for (const gc of world.level.goldCorn) {
    if (!gc.taken) drawGoldCorn(ctx, gc.x, gc.y, t, gc.bob);
  }
  for (const watch of world.level.watches) {
    if (!watch.taken) drawWatch(ctx, watch.x, watch.y, t, watch.bob);
  }
  // Rolling pins, rolling along the dining-room floor.
  for (const pin of world.pins) {
    drawRollingPin(ctx, pin.x, GROUND_Y - 12, pin.rot);
  }
  // Rolling barrels, rolling through the barn and the garden.
  for (const barrel of world.barrels) {
    drawBarrel(ctx, barrel.x, GROUND_Y - 30, barrel.rot);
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
  // Falling pots, with a telegraph while they still hang in the air.
  for (const pot of world.pots) {
    if (pot.warn > 0) {
      const pulse = 0.5 + Math.sin(t * 16) * 0.3;
      ctx.fillStyle = `rgba(192,57,43,${pulse})`;
      ellipse(ctx, pot.x, GROUND_Y + 4, 30, 8);
      ctx.strokeStyle = `rgba(192,57,43,${0.6 + pulse * 0.4})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(pot.x, pot.y + 30);
      ctx.lineTo(pot.x, GROUND_Y - 6);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.moveTo(pot.x, pot.y - 14);
      ctx.lineTo(pot.x + 16, pot.y + 14);
      ctx.lineTo(pot.x - 16, pot.y + 14);
      ctx.closePath();
      ctx.fill();
      text(ctx, '!', pot.x, pot.y + 2, 20, '#fff', 'center');
    }
    drawPot(ctx, pot.x, pot.y);
  }
  // Farmer, then turkey (turkey on top so it reads as the hero).
  const f = s.farmer;
  const running = f.mode === 'chase';
  drawShadow(ctx, f.x + f.width / 2, GROUND_Y, f.width * 0.6, 0, dusk);
  // Boss sprint: a red aura and speed lines while he lunges.
  if (f.bossSprint > 0) {
    const cx = f.x + f.width / 2;
    const cy = f.y + f.height / 2;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 90);
    glow.addColorStop(0, 'rgba(231,76,60,0.45)');
    glow.addColorStop(1, 'rgba(231,76,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 90, cy - 90, 180, 180);
    ctx.strokeStyle = 'rgba(231,76,60,0.8)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const ly = f.y + 20 + i * 26;
      ctx.beginPath();
      ctx.moveTo(cx - f.facing * 60, ly);
      ctx.lineTo(cx - f.facing * 110, ly);
      ctx.stroke();
    }
  }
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
  // The garden dog, whenever its kennel is on screen.
  const dog = world.dog;
  if (dog.x > camX - 100 && dog.x < camX + VIEW.width + 100) {
    drawShadow(ctx, dog.x + dog.width / 2, GROUND_Y, dog.width * 0.6, 0, dusk);
    drawDog(ctx, dog.x, dog.y, dog.width, dog.height, dog.facing, t, dog.mode === 'chase');
    if (dog.mode === 'chase') {
      const bx = dog.x + dog.width / 2;
      const by = dog.y - 26 + Math.sin(t * 6) * 3;
      ctx.fillStyle = '#fff';
      ellipse(ctx, bx, by, 15, 15);
      ctx.fillStyle = '#c0392b';
      text(ctx, '!', bx, by + 1, 24, '#c0392b', 'center');
    }
  }
  const tk = s.turkey;
  const moving = Math.abs(tk.vx) > 20;
  drawShadow(ctx, tk.x + tk.width / 2, GROUND_Y, tk.width * 0.55, GROUND_Y - (tk.y + tk.height), dusk);
  drawTurkey(ctx, tk.x, tk.y, tk.width, tk.height, tk.facing, t, {
    run: moving,
    hidden: tk.hidden,
    flash: tk.invuln > 0,
    airborne: !tk.onGround,
    lean: tk.lean,
    squashX: tk.squashX,
    squashY: tk.squashY,
    blink: tk.blink > 0,
  });
  // Pumpkin-pie shield: a golden ring around the turkey while it holds.
  if (tk.shield) {
    const cx = tk.x + tk.width / 2;
    const cy = tk.y + tk.height / 2;
    const pulse = 0.6 + Math.sin(t * 6) * 0.25;
    ctx.strokeStyle = `rgba(241,196,15,${pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 48, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = `rgba(241,196,15,${pulse * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 56, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Golden feather: a bright gold aura — the turkey glows untouchable.
  if (tk.goldTime > 0) {
    const cx = tk.x + tk.width / 2;
    const cy = tk.y + tk.height / 2;
    const pulse = 0.55 + Math.sin(t * 9) * 0.3;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 70);
    glow.addColorStop(0, `rgba(255,215,0,${pulse})`);
    glow.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 70, cy - 70, 140, 140);
    ctx.strokeStyle = `rgba(255,215,0,${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 50, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // GOLD RUSH: a bright gold aura — every point doubles right now.
  if (tk.goldRushTime > 0 && tk.goldTime <= 0) {
    const cx = tk.x + tk.width / 2;
    const cy = tk.y + tk.height / 2;
    const pulse = 0.5 + Math.sin(t * 8) * 0.28;
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 78);
    glow.addColorStop(0, `rgba(255,215,0,${pulse})`);
    glow.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 78, cy - 78, 156, 156);
    ctx.strokeStyle = `rgba(255,215,0,${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 56, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, 'x2', cx, cy - 62, 18, '#ffd700', 'center');
  }
  // Pepper shoes: little red shoes on the turkey's feet, with embers.
  if (tk.pepperTime > 0) {
    const fx = tk.x + tk.width / 2 - tk.facing * 8;
    const fy = tk.y + tk.height - 4;
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, fx - 10, fy, 10, 6);
    ellipse(ctx, fx + 10, fy, 10, 6);
    ctx.fillStyle = '#f1c40f';
    ellipse(ctx, fx, fy - 10, 3, 3);
  }
  // Corn magnet: a pulsing red ring showing the pull radius.
  if (tk.magnetTime > 0) {
    const cx = tk.x + tk.width / 2;
    const cy = tk.y + tk.height / 2;
    const pulse = 0.35 + Math.sin(t * 6) * 0.15;
    ctx.strokeStyle = `rgba(192,57,43,${pulse})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 66, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Particles on top of the actors: feathers, sparks, dust, leaves.
  drawParticles(ctx, world);
  // Floating score text, rising off the pickups.
  drawFloaters(ctx, world);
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
  // Dynamic lighting over the whole frame, in screen space.
  drawLighting(ctx, stage, t, world);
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
    } else if (p.kind === 'steam') {
      // A rising wisp: soft, swelling, nearly gone at the top.
      ctx.save();
      ctx.globalAlpha = a * 0.45;
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size * 0.8);
      ctx.restore();
    } else if (p.kind === 'firefly') {
      // A night spark with a pulsing halo.
      const pulse = 0.5 + Math.sin(p.rot * 3 + p.life * 6) * 0.4;
      ctx.save();
      ctx.globalAlpha = a * pulse;
      ctx.fillStyle = p.color;
      ellipse(ctx, p.x, p.y, p.size, p.size);
      ctx.globalAlpha = a * pulse * 0.35;
      ellipse(ctx, p.x, p.y, p.size * 2.6, p.size * 2.6);
      ctx.restore();
    } else if (p.kind === 'butterfly') {
      // Two wings beating as it drifts: a flap from the clock.
      const flap = Math.sin(p.life * 14 + p.rot) * 0.7;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = a * 0.95;
      ctx.fillStyle = p.color;
      ctx.rotate(flap * 0.4);
      ellipse(ctx, -5, -2, 6, 3);
      ellipse(ctx, 5, -2, 6, 3);
      ctx.fillStyle = 'rgba(60,30,10,0.7)';
      ellipse(ctx, 0, 0, 2, 5);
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
  text(ctx, 'Run 1,800 m through 6 stages — farmyard, barn, garden,', VIEW.width / 2, 264, 24, '#fff', 'center');
  text(ctx, 'kitchen, dining room and back door — 14 hazards, 7 power-ups, one very angry farmer!', VIEW.width / 2, 296, 24, '#fff', 'center');
  drawPanel(ctx, VIEW.width / 2 - 330, 330, 660, 186, 18);
  text(ctx, 'ARROWS / WASD — run      SPACE — jump / air-dash', VIEW.width / 2, 362, 22, '#ffd166', 'center');
  text(ctx, 'DOWN — hide behind hay bales      SHIFT — dash', VIEW.width / 2, 396, 22, '#ffd166', 'center');
  text(ctx, 'Mouse — steer      P — pause      R — restart      M — mute', VIEW.width / 2, 430, 22, '#ffd166', 'center');
  text(ctx, 'Corn +10   Feather +25   Pie = shield   Near-miss +5   Combo to x2', VIEW.width / 2, 458, 19, '#fdebd0', 'center');
  text(ctx, 'Gold = invincible   Pepper = speed   Magnet = corn   Heart = +1 life', VIEW.width / 2, 480, 17, '#ffd166', 'center');
  text(ctx, 'Gold corn = GOLD RUSH x2   Watch = slow-mo   Pots fall! Boss sprints!', VIEW.width / 2, 500, 17, '#ffd166', 'center');
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.fillStyle = `rgba(241,196,15,${pulse})`;
  // Button wider than its label, with room to spare: the text used to
  // spill past both edges.
  roundRect(ctx, VIEW.width / 2 - 240, 528, 480, 60, 14);
  ctx.fill();
  text(ctx, 'CLICK or press ENTER to play', VIEW.width / 2, 558, 24, '#3b2503', 'center');
  if (best > 0) text(ctx, `Best score: ${best}`, VIEW.width / 2, 622, 22, '#ffd166', 'center');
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
    text(ctx, 'You burst out the back door —', VIEW.width / 2, 282, 24, '#fff', 'center');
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
