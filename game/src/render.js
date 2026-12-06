// Scene painting: each room is drawn fresh every frame with gradients,
// layered silhouettes and drifting weather, so the lighthouse feels painted
// rather than tiled. The lamp room's window tracks the Meridian's approach,
// and lighting the lamp changes the whole sky.

import { state, flag, shipStage, VIEW } from './state.js';
import { drawWren, drawCat } from './characters.js';
import { roomHotspots, hotspotRect, hotspotGlint, hotspotGlints } from './rooms.js';

const W = VIEW.width;
const H = VIEW.height;

function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function drawScene(ctx) {
  const t = state.time;
  if (state.room === 'lamp') drawLampRoom(ctx, t);
  else if (state.room === 'quarters') drawQuarters(ctx, t);
  else drawCellar(ctx, t);
  drawGlints(ctx, t);
  drawHover(ctx);
  drawPlayer(ctx);
  drawVignette(ctx);
}

function playerScale(y) {
  return 0.82 + Math.max(0, Math.min(1, (y - 466) / 102)) * 0.34;
}

function drawPlayer(ctx) {
  const p = state.player;
  drawWren(ctx, p.x, p.y, playerScale(p.y), p.facing, p.phase, p.walking);
}

function drawGlints(ctx, t) {
  for (const h of roomHotspots(state.room)) {
    if (!hotspotGlints(h)) continue;
    const g = hotspotGlint(h);
    const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + g.x * 0.05);
    drawSparkle(ctx, g.x, g.y + Math.sin(t * 1.7 + g.y) * 3, 9 + pulse * 4, 0.35 + pulse * 0.4);
  }
}

function drawSparkle(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

function drawHover(ctx) {
  if (state.hoverId === null) return;
  const h = roomHotspots(state.room).find((item) => item.id === state.hoverId);
  if (!h) return;
  const r = hotspotRect(h);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,215,106,.9)';
  ctx.lineWidth = 2.5;
  ctx.shadowColor = 'rgba(255,190,60,.8)';
  ctx.shadowBlur = 12;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawVignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2 - 40, H * 0.42, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(2,3,10,.5)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

// ---------- shared building blocks ----------

function stoneWall(ctx, top, bottom, hueShift = 0) {
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 482);
  ctx.strokeStyle = `rgba(0,0,0,${0.16 + hueShift})`;
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row++) {
    const y = 30 + row * 58;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    const offset = row % 2 === 0 ? 0 : 90;
    for (let x = offset; x < W; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 58);
      ctx.stroke();
    }
  }
}

function plankFloor(ctx, base, dark) {
  const g = ctx.createLinearGradient(0, 480, 0, 600);
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 480, W, 240);
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = i * (W / 10);
    ctx.beginPath();
    ctx.moveTo(W / 2 + (x - W / 2) * 0.55, 480);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 528);
  ctx.lineTo(W, 528);
  ctx.moveTo(0, 592);
  ctx.lineTo(W, 592);
  ctx.stroke();
}

function stoneFloor(ctx) {
  const g = ctx.createLinearGradient(0, 480, 0, 640);
  g.addColorStop(0, '#4a4d55');
  g.addColorStop(1, '#26282f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 480, W, 240);
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row++) {
    const y = 516 + row * 52;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
    const offset = row % 2 === 0 ? 60 : 170;
    for (let x = offset; x < W; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 14, y + 52);
      ctx.stroke();
    }
  }
}

function drawRain(ctx, t, x0, y0, x1, y1, count, alpha) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, x1 - x0, y1 - y0);
  ctx.clip();
  ctx.strokeStyle = `rgba(190,215,240,${alpha})`;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < count; i++) {
    const speed = 620 + seeded(i) * 260;
    const span = (y1 - y0) + 60;
    const yy = y0 - 30 + ((seeded(i + 50) * span + t * speed) % span);
    const xx = x0 + seeded(i + 100) * (x1 - x0) + (yy - y0) * 0.14;
    ctx.beginPath();
    ctx.moveTo(xx, yy);
    ctx.lineTo(xx - 5, yy + 22);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDust(ctx, t, count) {
  ctx.fillStyle = 'rgba(255,236,190,.16)';
  for (let i = 0; i < count; i++) {
    const x = seeded(i + 200) * W + Math.sin(t * 0.4 + i) * 14;
    const y = 90 + seeded(i + 300) * 380 + Math.cos(t * 0.3 + i * 1.7) * 10;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + seeded(i) * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDoor(ctx, x, y, w, h, label, warm) {
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, warm ? '#6b4a2e' : '#4c3a2c');
  g.addColorStop(1, warm ? '#3f2a18' : '#2a1f16');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#17100a';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,.35)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 4) * i, y + 6);
    ctx.lineTo(x + (w / 4) * i, y + h - 6);
    ctx.stroke();
  }
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.arc(x + w - 18, y + h / 2, 6, 0, Math.PI * 2);
  ctx.fill();
  if (label) {
    ctx.fillStyle = 'rgba(243,233,210,.85)';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y - 10);
  }
}

function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.32) {
  ctx.fillStyle = `rgba(0,0,0,${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ---------- the lamp room ----------

function drawLampRoom(ctx, t) {
  const lit = flag('lampLit');
  stoneWall(ctx, lit ? '#5a5a66' : '#3c4152', lit ? '#3d3a44' : '#232636');
  // Dome ribs
  ctx.strokeStyle = 'rgba(10,12,20,.5)';
  ctx.lineWidth = 10;
  for (const x of [220, 640, 1060]) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + (640 - x) * 0.12, 60, x + (640 - x) * 0.05, 120);
    ctx.stroke();
  }
  drawStormWindow(ctx, t, lit);
  plankFloor(ctx, lit ? '#7a5c38' : '#5d4630', lit ? '#4c3822' : '#38281a');
  drawLampApparatus(ctx, t, lit);
  drawLogbookTable(ctx);
  drawHatch(ctx, 1096, 452);
  if (lit) drawBeam(ctx, t);
  drawDust(ctx, t, 26);
}

function drawStormWindow(ctx, t, lit) {
  const x = 116;
  const y = 84;
  const w = 312;
  const h = 284;
  // Sky and sea
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  if (lit) {
    sky.addColorStop(0, '#7d8fb5');
    sky.addColorStop(0.55, '#c9a06a');
    sky.addColorStop(1, '#3d5a74');
  } else {
    sky.addColorStop(0, '#1d2742');
    sky.addColorStop(0.6, '#27354f');
    sky.addColorStop(1, '#14202f');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Waves
  ctx.strokeStyle = lit ? 'rgba(240,220,180,.5)' : 'rgba(170,200,230,.4)';
  ctx.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 16) {
      const py = y + 196 + row * 20 + Math.sin(px * 0.05 + t * (1.6 + row * 0.3) + row * 2) * 4;
      if (px === 0) ctx.moveTo(x + px, py);
      else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  drawShip(ctx, t, lit, x, y, w);
  drawRain(ctx, t, x, y, x + w, y + h, lit ? 26 : 64, lit ? 0.3 : 0.55);
  // Frame and mullions
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,150,.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
}

function drawShip(ctx, t, lit, wx, wy, ww) {
  const stage = shipStage();
  const progress = [0.08, 0.3, 0.52, 0.74, 0.94][stage];
  const shipX = wx + 30 + progress * (ww - 120);
  const shipY = wy + 188 + Math.sin(t * 1.3) * 2.4;
  const s = 0.55 + progress * 0.5;
  ctx.save();
  ctx.translate(shipX, shipY);
  ctx.scale(s * (lit ? 1 : 1), s);
  ctx.fillStyle = '#0d1220';
  ctx.beginPath();
  ctx.moveTo(-38, 0);
  ctx.lineTo(38, 0);
  ctx.lineTo(28, 12);
  ctx.lineTo(-26, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-4, -26, 5, 26);
  ctx.fillRect(10, -18, 14, 18);
  // Riding lights
  const blink = Math.sin(t * 2.6) > -0.2;
  ctx.fillStyle = blink ? '#ffd76a' : '#8a6d2f';
  ctx.beginPath();
  ctx.arc(-1, -28, 3, 0, Math.PI * 2);
  ctx.arc(30, -6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2554a';
  ctx.beginPath();
  ctx.arc(-30, -6, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLampApparatus(ctx, t, lit) {
  const cx = 640;
  shadowEllipse(ctx, cx, 452, 130, 16, 0.4);
  // Pedestal
  const brass = ctx.createLinearGradient(cx - 70, 0, cx + 70, 0);
  brass.addColorStop(0, '#7a5a24');
  brass.addColorStop(0.5, '#c9a959');
  brass.addColorStop(1, '#6d4f1e');
  ctx.fillStyle = brass;
  ctx.fillRect(cx - 26, 360, 52, 88);
  ctx.fillRect(cx - 62, 438, 124, 14);
  ctx.fillRect(cx - 52, 348, 104, 14);
  // Lens housing
  ctx.fillStyle = '#2c3038';
  ctx.fillRect(cx - 84, 150, 168, 200);
  ctx.strokeStyle = '#c9a959';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 84, 150, 168, 200);
  // Fresnel rings
  for (let i = 0; i < 6; i++) {
    const ry = 168 + i * 30;
    const ring = ctx.createLinearGradient(cx - 70, ry, cx + 70, ry);
    if (lit) {
      ring.addColorStop(0, '#b06a1e');
      ring.addColorStop(0.5, '#ffd76a');
      ring.addColorStop(1, '#b06a1e');
    } else {
      ring.addColorStop(0, '#39424f');
      ring.addColorStop(0.5, '#5d6a78');
      ring.addColorStop(1, '#39424f');
    }
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.ellipse(cx, ry, 68, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Flame heart
  if (lit) {
    const flicker = 1 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
    const glow = ctx.createRadialGradient(cx, 250, 6, cx, 250, 190);
    glow.addColorStop(0, 'rgba(255,224,140,.85)');
    glow.addColorStop(0.35, 'rgba(255,190,80,.4)');
    glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 200, 50, 400, 400);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, 250, 16 * flicker, 30 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb35c';
    ctx.beginPath();
    ctx.ellipse(cx, 258, 9, 18 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#1c2129';
    ctx.beginPath();
    ctx.ellipse(cx, 250, 13, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flag('wickTrimmed') ? '#c9b98a' : '#0c0d10';
    ctx.fillRect(cx - 3, 232, 6, 16);
    // Oil gauge
    ctx.fillStyle = '#141824';
    ctx.fillRect(cx + 96, 300, 16, 62);
    ctx.fillStyle = flag('lampFilled') ? '#ffb35c' : '#39424f';
    ctx.fillRect(cx + 99, flag('lampFilled') ? 306 : 344, 10, flag('lampFilled') ? 52 : 14);
  }
  // Cap and vent
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(cx - 60, 150);
  ctx.lineTo(cx, 116);
  ctx.lineTo(cx + 60, 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 8, 98, 16, 20);
}

function drawBeam(ctx, t) {
  const angle = Math.sin(t * 0.5) * 0.5;
  ctx.save();
  ctx.translate(640, 250);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 640, 0);
  beam.addColorStop(0, 'rgba(255,230,150,.4)');
  beam.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(640, -90);
  ctx.lineTo(640, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawLogbookTable(ctx) {
  shadowEllipse(ctx, 980, 476, 120, 13);
  ctx.fillStyle = '#4c3520';
  ctx.fillRect(886, 392, 188, 16);
  ctx.fillRect(896, 408, 14, 66);
  ctx.fillRect(1050, 408, 14, 66);
  // Open logbook
  ctx.fillStyle = '#efe3c2';
  ctx.beginPath();
  ctx.moveTo(936, 392);
  ctx.quadraticCurveTo(980, 380, 1024, 392);
  ctx.lineTo(1024, 364);
  ctx.quadraticCurveTo(980, 352, 936, 364);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a7a4d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,40,.6)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(946, 368 + i * 7);
    ctx.quadraticCurveTo(980, 360 + i * 7, 1014, 368 + i * 7);
    ctx.stroke();
  }
  // Pencil and mug
  ctx.strokeStyle = '#c63b2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1040, 388);
  ctx.lineTo(1062, 378);
  ctx.stroke();
  ctx.fillStyle = '#2e7d86';
  ctx.fillRect(900, 368, 20, 24);
}

function drawHatch(ctx, x, y) {
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x, y, 150, 116);
  ctx.strokeStyle = '#6d4f1e';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, 150, 116);
  ctx.strokeStyle = 'rgba(255,220,150,.25)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 29);
    ctx.lineTo(x + 150, y + i * 29);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c9a959';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 75, y + 58, 13, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(243,233,210,.85)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('down', x + 75, y - 10);
}

// ---------- the keeper's quarters ----------

function drawQuarters(ctx, t) {
  stoneWall(ctx, '#4a4038', '#2e2620');
  // Warm stove glow from the right
  const glow = ctx.createRadialGradient(1120, 300, 30, 1120, 300, 420);
  glow.addColorStop(0, 'rgba(255,170,80,.2)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 482);
  drawDoor(ctx, 36, 176, 148, 298, 'to the lamp', true);
  drawDoor(ctx, 1152, 196, 110, 278, 'cellar', false);
  drawSmallWindow(ctx, t);
  plankFloor(ctx, '#6d4f30', '#3f2c1a');
  drawRug(ctx);
  drawCupboard(ctx);
  drawBed(ctx, t);
  drawDesk(ctx);
  if (!flag('gotHook')) drawWallHook(ctx);
  // The cat: on the rug until bribed, then asleep on the bed
  if (flag('catFed')) drawCat(ctx, 520, 388, 0.98, true, t);
  else drawCat(ctx, 710, 508, 1.05, false, t);
  drawDust(ctx, t, 20);
}

function drawSmallWindow(ctx, t) {
  const x = 700;
  const y = 70;
  const w = 150;
  const h = 170;
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, flag('lampLit') ? '#8fa3c4' : '#1d2742');
  sky.addColorStop(1, flag('lampLit') ? '#c9a06a' : '#14202f');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  drawRain(ctx, t, x, y, x + w, y + h, 30, 0.5);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.stroke();
}

function drawRug(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(716, 522, 160, 38, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#7a3040';
  ctx.fillRect(550, 480, 340, 90);
  ctx.fillStyle = '#93455a';
  ctx.fillRect(570, 492, 300, 62);
  ctx.fillStyle = '#c9a959';
  for (let i = 0; i < 7; i++) {
    ctx.save();
    ctx.translate(606 + i * 38, 522);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(716, 522, 160, 38, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawCupboard(ctx) {
  shadowEllipse(ctx, 336, 478, 92, 12);
  const g = ctx.createLinearGradient(262, 148, 412, 344);
  g.addColorStop(0, '#7a5636');
  g.addColorStop(1, '#4c3520');
  ctx.fillStyle = g;
  ctx.fillRect(262, 148, 150, 196);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4;
  ctx.strokeRect(262, 148, 150, 196);
  ctx.beginPath();
  ctx.moveTo(337, 148);
  ctx.lineTo(337, 344);
  ctx.stroke();
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.arc(326, 246, 5, 0, Math.PI * 2);
  ctx.arc(348, 246, 5, 0, Math.PI * 2);
  ctx.fill();
  // Jars on top
  ctx.fillStyle = '#8fb5a8';
  ctx.fillRect(282, 116, 26, 32);
  ctx.fillStyle = '#c98a5a';
  ctx.fillRect(318, 108, 30, 40);
  ctx.fillStyle = '#7d8fb5';
  ctx.fillRect(358, 120, 24, 28);
  ctx.fillStyle = 'rgba(243,233,210,.85)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('stores', 337, 138);
}

function drawBed(ctx, t) {
  shadowEllipse(ctx, 540, 476, 130, 13);
  // Headboard and footboard
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(424, 300, 20, 172);
  ctx.fillRect(636, 340, 16, 132);
  ctx.beginPath();
  ctx.arc(434, 298, 11, 0, Math.PI * 2);
  ctx.arc(644, 338, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(444, 312, 196, 12);
  const blanket = ctx.createLinearGradient(430, 380, 650, 470);
  blanket.addColorStop(0, '#31556e');
  blanket.addColorStop(1, '#1d3448');
  ctx.fillStyle = blanket;
  ctx.fillRect(430, 384, 220, 72);
  // Pillow, plump against the headboard
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.ellipse(492, 372, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,100,60,.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#c9a959';
  ctx.fillRect(430, 384, 220, 8);
  ctx.strokeStyle = 'rgba(255,255,255,.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(460 + i * 48, 398);
    ctx.lineTo(460 + i * 48, 448);
    ctx.stroke();
  }
}

function drawDesk(ctx) {
  shadowEllipse(ctx, 1042, 476, 140, 13);
  const g = ctx.createLinearGradient(912, 298, 1174, 472);
  g.addColorStop(0, '#6d4a2c');
  g.addColorStop(1, '#3f2a18');
  ctx.fillStyle = g;
  ctx.fillRect(912, 298, 262, 174);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4;
  ctx.strokeRect(912, 298, 262, 174);
  // The drawer
  ctx.fillStyle = flag('gotMatches') ? '#2c1e12' : '#54381f';
  ctx.fillRect(952, 348, 182, 78);
  ctx.strokeStyle = '#17100a';
  ctx.strokeRect(952, 348, 182, 78);
  ctx.strokeStyle = '#d9a83c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(1043, 392, 10, 0, Math.PI * 2);
  ctx.stroke();
  if (!flag('gotMatches')) {
    ctx.fillStyle = '#0f0b06';
    ctx.beginPath();
    ctx.arc(1043, 368, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // On the desk: kettle, papers, a photograph
  ctx.fillStyle = '#8d939c';
  ctx.beginPath();
  ctx.ellipse(962, 286, 22, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(956, 262, 12, 12);
  ctx.fillStyle = '#efe3c2';
  ctx.save();
  ctx.translate(1060, 288);
  ctx.rotate(-0.08);
  ctx.fillRect(-30, -10, 60, 20);
  ctx.restore();
  ctx.fillStyle = '#31556e';
  ctx.fillRect(1112, 258, 40, 50);
  ctx.fillStyle = '#eec39b';
  ctx.beginPath();
  ctx.arc(1132, 278, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawWallHook(ctx) {
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(218, 244);
  ctx.lineTo(218, 278);
  ctx.arc(206, 288, 13, -Math.PI / 2, Math.PI * 0.85, false);
  ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.fillRect(208, 236, 20, 8);
}

// ---------- the cellar ----------

function drawCellar(ctx, t) {
  stoneWall(ctx, '#33363e', '#1c1e24', 0.06);
  // Cold light from a caged bulb
  const glow = ctx.createRadialGradient(640, 90, 20, 640, 90, 520);
  glow.addColorStop(0, 'rgba(200,220,255,.16)');
  glow.addColorStop(1, 'rgba(200,220,255,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 482);
  ctx.strokeStyle = '#14161c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 62);
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(640, 74, 11 + Math.sin(t * 7) * 0.7, 0, Math.PI * 2);
  ctx.fill();
  drawDoor(ctx, 36, 176, 148, 298, 'up', false);
  stoneFloor(ctx);
  drawPuddle(ctx, t);
  drawBarrels(ctx);
  drawShelf(ctx);
  drawToolTin(ctx);
  if (!flag('gotRope')) drawRopeCoil(ctx);
  drawCobweb(ctx);
  drawDust(ctx, t, 14);
}

function drawPuddle(ctx, t) {
  ctx.fillStyle = 'rgba(120,160,200,.22)';
  ctx.beginPath();
  ctx.ellipse(560, 540, 120, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,225,250,.35)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const r = 12 + ((t * 22 + i * 18) % 40);
    ctx.beginPath();
    ctx.ellipse(560, 540, r * 1.8, r * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawBarrels(ctx) {
  shadowEllipse(ctx, 342, 486, 130, 14);
  const positions = flag('barrelMoved') ? [[286, 400], [392, 408]] : [[300, 398], [384, 398]];
  for (const [bx, by] of positions) {
    const g = ctx.createLinearGradient(bx - 44, by, bx + 44, by);
    g.addColorStop(0, '#5d4026');
    g.addColorStop(0.5, '#8a6136');
    g.addColorStop(1, '#4c3319');
    ctx.fillStyle = g;
    // Barrel body: flat top and bottom, sides bulging out
    ctx.beginPath();
    ctx.moveTo(bx - 34, by - 52);
    ctx.quadraticCurveTo(bx - 48, by, bx - 34, by + 52);
    ctx.lineTo(bx + 34, by + 52);
    ctx.quadraticCurveTo(bx + 48, by, bx + 34, by - 52);
    ctx.closePath();
    ctx.fill();
    // Staves
    ctx.strokeStyle = 'rgba(30,18,8,.45)';
    ctx.lineWidth = 2;
    for (const off of [-22, -8, 8, 22]) {
      ctx.beginPath();
      ctx.moveTo(bx + off, by - 50);
      ctx.quadraticCurveTo(bx + off * 1.35, by, bx + off, by + 50);
      ctx.stroke();
    }
    // Top rim and hoops
    ctx.fillStyle = '#6d4a2c';
    ctx.beginPath();
    ctx.ellipse(bx, by - 52, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c1e10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx - 44, by - 22);
    ctx.quadraticCurveTo(bx, by - 14, bx + 44, by - 22);
    ctx.moveTo(bx - 44, by + 26);
    ctx.quadraticCurveTo(bx, by + 34, bx + 44, by + 26);
    ctx.stroke();
  }
  if (flag('barrelMoved')) {
    // The mysterious boot
    ctx.fillStyle = '#24303e';
    ctx.fillRect(332, 452, 16, 26);
    ctx.fillRect(332, 470, 30, 10);
  }
}

function drawShelf(ctx) {
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(520, 226, 302, 14);
  ctx.fillRect(536, 240, 12, 30);
  ctx.fillRect(794, 240, 12, 30);
  // Jars and tins along the shelf
  ctx.fillStyle = '#5d6a78';
  ctx.fillRect(540, 188, 30, 38);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(582, 196, 26, 30);
  ctx.fillStyle = '#4c5e50';
  ctx.fillRect(756, 190, 32, 36);
  if (!flag('gotOil')) {
    // The oil can, smugly out of reach
    const g = ctx.createLinearGradient(640, 150, 700, 226);
    g.addColorStop(0, '#c8ccd2');
    g.addColorStop(1, '#6d7278');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(646, 226);
    ctx.lineTo(646, 182);
    ctx.lineTo(662, 166);
    ctx.lineTo(680, 166);
    ctx.lineTo(694, 182);
    ctx.lineTo(694, 226);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4c5057';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.strokeStyle = '#5d626a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(680, 168);
    ctx.lineTo(706, 152);
    ctx.stroke();
    ctx.fillStyle = '#d9a83c';
    ctx.fillRect(663, 158, 16, 9);
    ctx.fillStyle = 'rgba(243,233,210,.85)';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('lamp oil', 670, 140);
  }
}

function drawToolTin(ctx) {
  shadowEllipse(ctx, 934, 476, 96, 12);
  // Crate
  ctx.fillStyle = '#54381f';
  ctx.fillRect(862, 408, 144, 64);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.strokeRect(862, 408, 144, 64);
  ctx.beginPath();
  ctx.moveTo(862, 440);
  ctx.lineTo(1006, 440);
  ctx.stroke();
  // Tin
  const g = ctx.createLinearGradient(890, 360, 978, 408);
  g.addColorStop(0, '#7d8a96');
  g.addColorStop(1, '#4c565f');
  ctx.fillStyle = g;
  ctx.fillRect(890, 364, 88, 44);
  ctx.strokeStyle = '#23282e';
  ctx.strokeRect(890, 364, 88, 44);
  if (flag('gotScissors')) {
    ctx.fillStyle = '#39424f';
    ctx.fillRect(890, 356, 88, 10);
  } else {
    ctx.fillStyle = '#9aa3ad';
    ctx.fillRect(886, 354, 96, 12);
    ctx.fillStyle = '#d9a83c';
    ctx.fillRect(926, 366, 16, 10);
  }
  ctx.fillStyle = 'rgba(243,233,210,.85)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('tools', 934, 346);
}

function drawRopeCoil(ctx) {
  shadowEllipse(ctx, 1112, 514, 70, 10);
  ctx.strokeStyle = '#b98d4f';
  ctx.lineWidth = 7;
  for (const r of [42, 30, 18]) {
    ctx.beginPath();
    ctx.ellipse(1112, 488, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a652f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(1112, 486, 36, 15, 0, Math.PI * 0.1, Math.PI * 0.8);
  ctx.stroke();
  ctx.strokeStyle = '#b98d4f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1148, 494);
  ctx.quadraticCurveTo(1180, 502, 1196, 492);
  ctx.stroke();
}

function drawCobweb(ctx) {
  ctx.strokeStyle = 'rgba(220,225,235,.28)';
  ctx.lineWidth = 1.4;
  const cx = 1246;
  const cy = 30;
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * 0.55 + i * 0.22;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
    ctx.stroke();
  }
  for (const r of [34, 62, 90]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.55, Math.PI * 1.45);
    ctx.stroke();
  }
}
