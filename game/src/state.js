// Game state: where Wren stands, what she carries, and every story flag the
// puzzles and the cat remember. One plain object the whole game reads.

export const VIEW = { width: 1280, height: 720 };
export const FLOOR = { minX: 56, maxX: 1224, minY: 466, maxY: 568 };

export const state = {
  started: false,
  room: 'quarters',
  flags: {},
  inventory: [],
  selected: null,
  player: { x: 640, y: 536, tx: 640, ty: 536, walking: false, facing: 1, phase: 0, pending: null },
  hoverId: null,
  endingShown: false,
  time: 0,
  frozen: false,
};

export function resetGame() {
  state.started = false;
  state.room = 'quarters';
  state.flags = {};
  state.inventory = [];
  state.selected = null;
  state.player = { x: 640, y: 536, tx: 640, ty: 536, walking: false, facing: 1, phase: 0, pending: null };
  state.hoverId = null;
  state.endingShown = false;
  state.time = 0;
  state.frozen = false;
}

export function flag(name) {
  return state.flags[name] === true;
}

export function setFlag(name, value = true) {
  state.flags[name] = value;
}

export function hasItem(id) {
  return state.inventory.includes(id);
}

export function addItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
}

export function removeItem(id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

/** How close the Meridian has come: 0 far off, 4 safe past the point. */
export function shipStage() {
  if (flag('lampLit')) return 4;
  let stage = 0;
  if (flag('gotMatches')) stage += 1;
  if (flag('gotOil')) stage += 1;
  if (flag('gotScissors')) stage += 1;
  return stage;
}
