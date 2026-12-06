// The satchel's contents: names, examine lines, and a small painted icon for
// each item, drawn with canvas paths so the inventory needs no image files.

export const ITEMS = {
  biscuit: {
    name: 'Oat biscuit',
    examine: 'A hard oat biscuit from the cupboard tin. Keeper Aldous calls them "ballast". Miso calls them dinner.',
  },
  brassKey: {
    name: 'Brass key',
    examine: 'A small brass key, warm from under the rug. It smells faintly of cat.',
  },
  matches: {
    name: 'Matches',
    examine: 'A tin of storm matches. Three left, and every one of them precious tonight.',
  },
  hook: {
    name: 'Iron hook',
    examine: 'A stout iron hook from beside the stair door, for hauling crates up the tower.',
  },
  rope: {
    name: 'Coil of rope',
    examine: 'A good length of tarred rope. Smells of the harbour and old summers.',
  },
  grapple: {
    name: 'Hook and rope',
    examine: 'Hook lashed to rope: a proper little grapple, ready to go fishing for things on high shelves.',
  },
  oilCan: {
    name: 'Oil can',
    examine: 'The lamp-oil can, heavy and full. It sloshes in a deeply reassuring way.',
  },
  scissors: {
    name: 'Wick scissors',
    examine: 'Short, sharp wick scissors from the cellar tin. For trimming a charred wick to a clean edge.',
  },
};

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

/** Paint one item's icon inside a square of `size` at (x, y). */
export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (id === 'biscuit') drawBiscuit(ctx);
  else if (id === 'brassKey') drawKey(ctx);
  else if (id === 'matches') drawMatches(ctx);
  else if (id === 'hook') drawHook(ctx, false);
  else if (id === 'rope') drawRope(ctx);
  else if (id === 'grapple') { drawRope(ctx); drawHook(ctx, true); }
  else if (id === 'oilCan') drawOilCan(ctx);
  else if (id === 'scissors') drawScissors(ctx);
  ctx.restore();
}

function drawBiscuit(ctx) {
  const g = ctx.createRadialGradient(28, 26, 4, 32, 32, 24);
  g.addColorStop(0, '#e8b96f');
  g.addColorStop(1, '#b07a35');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(32, 32, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a24';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7c4d1c';
  for (const [cx, cy] of [[24, 26], [38, 22], [30, 38], [42, 36], [22, 40]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawKey(ctx) {
  ctx.strokeStyle = '#d9a83c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(22, 24, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(29, 31);
  ctx.lineTo(50, 52);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(43, 45);
  ctx.lineTo(50, 38);
  ctx.moveTo(49, 51);
  ctx.lineTo(56, 44);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,190,.8)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(19, 21, 6, Math.PI * 0.8, Math.PI * 1.5);
  ctx.stroke();
}

function drawMatches(ctx) {
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(14, 26, 36, 22);
  ctx.fillStyle = '#a86a3d';
  ctx.fillRect(14, 26, 36, 6);
  ctx.strokeStyle = '#5d3419';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 26, 36, 22);
  ctx.fillStyle = '#f3e2b8';
  ctx.fillRect(20, 34, 24, 8);
  for (const mx of [24, 32, 40]) {
    ctx.strokeStyle = '#e8cf9a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx, 26);
    ctx.lineTo(mx + 2, 12);
    ctx.stroke();
    ctx.fillStyle = '#c63b2e';
    ctx.beginPath();
    ctx.arc(mx + 2, 11, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHook(ctx, withRope) {
  ctx.strokeStyle = '#9aa3ad';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(32, 8);
  ctx.lineTo(32, 34);
  ctx.arc(24, 42, 9, -Math.PI / 2, Math.PI * 0.85, false);
  ctx.stroke();
  ctx.strokeStyle = '#c7ced6';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(30, 10);
  ctx.lineTo(30, 32);
  ctx.stroke();
  if (withRope) {
    ctx.strokeStyle = '#b98d4f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(32, 8);
    ctx.quadraticCurveTo(48, 16, 44, 30);
    ctx.stroke();
  }
}

function drawRope(ctx) {
  ctx.strokeStyle = '#b98d4f';
  ctx.lineWidth = 4;
  for (const r of [16, 11, 6]) {
    ctx.beginPath();
    ctx.arc(32, 34, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a652f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 34, 13.5, Math.PI * 0.2, Math.PI * 0.9);
  ctx.stroke();
}

function drawOilCan(ctx) {
  const g = ctx.createLinearGradient(18, 20, 46, 52);
  g.addColorStop(0, '#c8ccd2');
  g.addColorStop(0.5, '#8d939c');
  g.addColorStop(1, '#6d7278');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(20, 52);
  ctx.lineTo(20, 30);
  ctx.lineTo(30, 20);
  ctx.lineTo(38, 20);
  ctx.lineTo(46, 30);
  ctx.lineTo(46, 52);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#4c5057';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#5d626a';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(38, 22);
  ctx.lineTo(54, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(20, 34);
  ctx.quadraticCurveTo(10, 40, 20, 48);
  ctx.stroke();
  ctx.fillStyle = '#d9a83c';
  ctx.fillRect(29, 15, 10, 6);
}

function drawScissors(ctx) {
  ctx.strokeStyle = '#c7ced6';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(24, 44);
  ctx.lineTo(48, 12);
  ctx.moveTo(42, 44);
  ctx.lineTo(18, 12);
  ctx.stroke();
  ctx.strokeStyle = '#d9a83c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(20, 50, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, 50, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8a5a24';
  ctx.beginPath();
  ctx.arc(33, 28, 2.6, 0, Math.PI * 2);
  ctx.fill();
}
