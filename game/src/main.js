// Boot and game loop: wires the canvas, the HUD (room name, objective,
// dialogue box, satchel), walking, and the click-to-interact flow together.
// A click on a hotspot walks Wren to it first, then the puzzle answers.

import { state, resetGame, flag, FLOOR, VIEW } from './state.js';
import { ROOMS, roomHotspots, hotspotRect, hotspotStand, interact, combineItems, objectiveFor, hintFor } from './rooms.js';
import { ITEMS, itemName, drawItemIcon } from './items.js';
import { say, advanceDialogue, updateDialogue, dialogueActive, visibleText, speakerName } from './dialogue.js';
import { drawScene } from './render.js';
import { attachInput } from './input.js';
import { unlockAudio, playSound, setMuted, updateAudio, audio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const els = {
  roomName: document.getElementById('roomName'),
  objective: document.getElementById('objective'),
  hoverTag: document.getElementById('hoverTag'),
  dialogue: document.getElementById('dialogue'),
  dialogueBox: document.getElementById('dialogueBox'),
  speaker: document.getElementById('speaker'),
  dialogueText: document.getElementById('dialogueText'),
  inventory: document.getElementById('inventory'),
  selectedHint: document.getElementById('selectedHint'),
  titleScreen: document.getElementById('titleScreen'),
  endingScreen: document.getElementById('endingScreen'),
  status: document.getElementById('status'),
  muteBtn: document.getElementById('muteBtn'),
};

const WALK_SPEED = 285;
const keysDown = new Set();
let lastInventorySignature = '';
let stepSoundTimer = 0;

function announce(text) {
  els.status.textContent = text;
}

function hotspotAt(x, y) {
  // Later hotspots win ties, so the cat outranks the rug she sits on.
  const list = roomHotspots(state.room);
  for (let i = list.length - 1; i >= 0; i--) {
    const r = hotspotRect(list[i]);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
  }
  return null;
}

function walkTo(x, y, pending = null) {
  const p = state.player;
  p.tx = Math.max(FLOOR.minX, Math.min(FLOOR.maxX, x));
  p.ty = Math.max(FLOOR.minY, Math.min(FLOOR.maxY, y));
  p.walking = true;
  p.pending = pending;
  if (p.tx !== p.x) p.facing = p.tx > p.x ? 1 : -1;
}

function enterRoom(roomId) {
  state.room = roomId;
  const p = state.player;
  const entries = {
    lamp: { x: 1120, y: 540, facing: -1 },
    quarters: { x: 640, y: 540, facing: 1 },
    cellar: { x: 190, y: 540, facing: 1 },
  };
  const entry = entries[roomId];
  p.x = entry.x;
  p.y = entry.y;
  p.tx = entry.x;
  p.ty = entry.y;
  p.facing = entry.facing;
  p.walking = false;
  p.pending = null;
  state.hoverId = null;
  playSound('click');
}

function runInteraction(hotspotId) {
  const item = state.selected;
  const result = interact(hotspotId, item);
  state.selected = null;
  if (result.sound) playSound(result.sound);
  const finish = () => {
    if (result.goto) enterRoom(result.goto);
    if (result.ending) showEnding();
  };
  if (result.lines && result.lines.length > 0) {
    say(result.lines, finish);
    announce(result.lines[0].text);
  } else {
    finish();
  }
}

function showEnding() {
  if (state.frozen) return;
  state.endingShown = true;
  els.endingScreen.style.display = 'flex';
}

function startGame() {
  resetGame();
  state.started = true;
  els.titleScreen.style.display = 'none';
  els.endingScreen.style.display = 'none';
  unlockAudio();
  say([
    { who: 'Wren', text: 'Thunder. Rain. And the lamp — oh no. The lamp is out.' },
    { who: 'Wren', text: 'Aldous is ashore with a broken leg, the Meridian is due before dawn, and the reef does not care about any of that.' },
    { who: 'Miso', text: 'Mrow. (From the rug, with great authority.)' },
    { who: 'Wren', text: 'Right. Trim, fill, light — the way Aldous taught me. First, the logbook in the lamp room. Or… a look around here.' },
  ]);
  announce('The lamp is out. Relight it before the Meridian arrives.');
}

function onHover(x, y, clientX, clientY) {
  if (!state.started || state.frozen) return;
  const h = dialogueActive() ? null : hotspotAt(x, y);
  state.hoverId = h ? h.id : null;
  if (h) {
    els.hoverTag.textContent = state.selected ? `${itemName(state.selected)} → ${h.label}` : h.label;
    els.hoverTag.style.display = 'block';
    els.hoverTag.style.left = `${clientX}px`;
    els.hoverTag.style.top = `${clientY}px`;
    canvas.style.cursor = 'pointer';
  } else {
    els.hoverTag.style.display = 'none';
    canvas.style.cursor = 'default';
  }
}

function onPress(x, y, button) {
  unlockAudio();
  if (!state.started || state.frozen) return;
  if (els.endingScreen.style.display === 'flex') return;
  if (dialogueActive()) {
    advanceDialogue();
    playSound('click');
    return;
  }
  if (button === 2) {
    state.selected = null;
    return;
  }
  const h = hotspotAt(x, y);
  if (h) {
    const stand = hotspotStand(h);
    const p = state.player;
    if (Math.abs(p.x - stand.x) < 14 && Math.abs(p.y - stand.y) < 14) {
      runInteraction(h.id);
    } else {
      walkTo(stand.x, stand.y, h.id);
    }
    playSound('click');
    return;
  }
  if (y > FLOOR.minY - 30) {
    walkTo(x, y);
    playSound('click');
  }
}

function onKey(code, down) {
  if (down) keysDown.add(code);
  else keysDown.delete(code);
  if (!down || !state.started) return;
  unlockAudio();
  if (code === 'Space' || code === 'Enter') {
    if (dialogueActive()) advanceDialogue();
  } else if (code === 'Escape') {
    state.selected = null;
    state.player.pending = null;
  } else if (code === 'KeyM') {
    toggleMute();
  } else if (code === 'KeyE') {
    if (dialogueActive()) {
      advanceDialogue();
      return;
    }
    const p = state.player;
    let best = null;
    let bestDist = 190;
    for (const h of roomHotspots(state.room)) {
      const s = hotspotStand(h);
      const d = Math.hypot(s.x - p.x, s.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
    if (best) {
      const s = hotspotStand(best);
      if (bestDist < 16) runInteraction(best.id);
      else walkTo(s.x, s.y, best.id);
    }
  }
}

function toggleMute() {
  setMuted(!audio.muted);
  els.muteBtn.textContent = audio.muted ? 'Sound: off' : 'Sound: on';
}

function onItemClick(itemId, event) {
  unlockAudio();
  if (!state.started || state.frozen || dialogueActive()) return;
  if (event.button === 2) {
    say([{ who: 'Wren', text: ITEMS[itemId].examine }]);
    return;
  }
  if (state.selected === itemId) {
    state.selected = null;
    playSound('click');
    return;
  }
  if (state.selected !== null) {
    const lines = combineItems(state.selected, itemId);
    if (lines !== null) {
      state.selected = null;
      say(lines);
      playSound('pickup');
    } else {
      say([{ who: 'Wren', text: `${itemName(state.selected)} and ${itemName(itemId).toLowerCase()}… no. Those two have nothing to say to each other.` }]);
      state.selected = null;
    }
    return;
  }
  state.selected = itemId;
  playSound('click');
}

function renderInventory() {
  const signature = state.inventory.join(',') + '|' + (state.selected || '');
  if (signature === lastInventorySignature) return;
  lastInventorySignature = signature;
  els.inventory.innerHTML = '';
  const slots = Math.max(6, state.inventory.length);
  for (let i = 0; i < slots; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const itemId = state.inventory[i];
    if (itemId) {
      slot.dataset.item = itemId;
      if (state.selected === itemId) slot.classList.add('selected');
      const icon = document.createElement('canvas');
      icon.width = 132;
      icon.height = 132;
      drawItemIcon(icon.getContext('2d'), itemId, 6, 6, 120);
      slot.appendChild(icon);
      const label = document.createElement('div');
      label.className = 'itemName';
      label.textContent = itemName(itemId);
      slot.appendChild(label);
      slot.title = `${itemName(itemId)} — click to select, right-click to examine`;
      slot.addEventListener('pointerdown', (event) => onItemClick(itemId, event));
      slot.addEventListener('contextmenu', (event) => event.preventDefault());
    }
    els.inventory.appendChild(slot);
  }
  els.selectedHint.textContent = state.selected
    ? `Using: ${itemName(state.selected)} — click a hotspot, or another item`
    : state.inventory.length > 0
      ? 'Click an item to use it. Right-click to examine.'
      : 'Your satchel is empty. For now.';
}

function updatePlayer(dt) {
  const p = state.player;
  // Keyboard walking overrides click targets while held.
  let kx = 0;
  let ky = 0;
  if (!dialogueActive() && !state.frozen) {
    if (keysDown.has('ArrowLeft') || keysDown.has('KeyA')) kx -= 1;
    if (keysDown.has('ArrowRight') || keysDown.has('KeyD')) kx += 1;
    if (keysDown.has('ArrowUp') || keysDown.has('KeyW')) ky -= 1;
    if (keysDown.has('ArrowDown') || keysDown.has('KeyS')) ky += 1;
  }
  if (kx !== 0 || ky !== 0) {
    p.pending = null;
    p.walking = true;
    const len = Math.hypot(kx, ky);
    p.x += (kx / len) * WALK_SPEED * dt;
    p.y += (ky / len) * WALK_SPEED * 0.55 * dt;
    p.tx = p.x;
    p.ty = p.y;
    if (kx !== 0) p.facing = kx > 0 ? 1 : -1;
    p.phase += dt * 11;
    stepSoundTimer -= dt;
    if (stepSoundTimer <= 0) {
      playSound('step');
      stepSoundTimer = 0.34;
    }
    p.x = Math.max(FLOOR.minX, Math.min(FLOOR.maxX, p.x));
    p.y = Math.max(FLOOR.minY, Math.min(FLOOR.maxY, p.y));
    return;
  }
  if (!p.walking) {
    p.phase += dt * 2;
    return;
  }
  const dx = p.tx - p.x;
  const dy = p.ty - p.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= Math.max(step, 3)) {
    p.x = p.tx;
    p.y = p.ty;
    p.walking = false;
    if (p.pending !== null) {
      const pending = p.pending;
      p.pending = null;
      runInteraction(pending);
    }
  } else {
    p.x += (dx / dist) * step;
    p.y += (dy / dist) * step;
    p.facing = dx >= 0 ? 1 : -1;
    p.phase += dt * 11;
    stepSoundTimer -= dt;
    if (stepSoundTimer <= 0) {
      playSound('step');
      stepSoundTimer = 0.34;
    }
  }
}

function updateHud() {
  els.roomName.textContent = ROOMS[state.room].name;
  els.objective.textContent = state.started ? objectiveFor() : '';
  if (dialogueActive()) {
    els.dialogue.style.display = 'flex';
    els.speaker.textContent = speakerName();
    els.speaker.style.color = speakerName() === 'Miso' ? '#f0b93c' : speakerName() === 'Wren' ? '#ffb35c' : '#a8c8e8';
    els.dialogueText.textContent = visibleText();
  } else {
    els.dialogue.style.display = 'none';
  }
  renderInventory();
}

let lastTimestamp = 0;
let shotFrames = 0;
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  if (!state.frozen) state.time += dt;
  updateDialogue(dt);
  if (state.started) updatePlayer(dt);
  updateAudio(dt, !flag('lampLit'));
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawScene(ctx);
  updateHud();
  if (state.frozen) {
    shotFrames += 1;
    if (shotFrames >= 3) document.body.dataset.shotReady = '1';
  }
  requestAnimationFrame(frame);
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot !== null) {
    stageShot(shot);
    els.titleScreen.style.display = 'none';
    els.endingScreen.style.display = 'none';
  } else {
    resetGame();
    els.titleScreen.style.display = 'flex';
  }
  attachInput(canvas, { onHover, onPress, onKey });
  els.dialogueBox.addEventListener('pointerdown', () => {
    unlockAudio();
    if (dialogueActive()) advanceDialogue();
  });
  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('againBtn').addEventListener('click', startGame);
  document.getElementById('lingerBtn').addEventListener('click', () => {
    els.endingScreen.style.display = 'none';
  });
  document.getElementById('restartBtn').addEventListener('click', () => {
    els.endingScreen.style.display = 'none';
    startGame();
  });
  els.muteBtn.addEventListener('click', () => {
    unlockAudio();
    toggleMute();
  });
  document.getElementById('hintBtn').addEventListener('click', () => {
    unlockAudio();
    if (state.started && !dialogueActive()) say(hintFor());
  });
  // A small handle for automated play-testing.
  window.__game = {
    state,
    hotspots: () => roomHotspots(state.room).map((h) => ({ id: h.id, label: h.label, rect: hotspotRect(h), stand: hotspotStand(h) })),
    dialogueActive,
    advanceDialogue,
    startGame,
  };
  requestAnimationFrame(frame);
}

boot();
