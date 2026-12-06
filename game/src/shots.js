// Screenshot scenes behind ?shot=cover|quarters|cellar|ending. Each one
// stages a real moment of the story — the same state the puzzles produce —
// with the dialogue showing and time frozen, so the frame is exactly what
// a player sees at that point in the night.

import { state, resetGame, setFlag, addItem } from './state.js';
import { say, dialogue } from './dialogue.js';

function placePlayer(x, y, facing) {
  state.player.x = x;
  state.player.y = y;
  state.player.tx = x;
  state.player.ty = y;
  state.player.walking = false;
  state.player.facing = facing;
  state.player.phase = 1.2;
}

export function stageShot(name) {
  resetGame();
  state.started = true;
  state.frozen = true;
  state.time = 7.3;
  dialogue.instant = true;

  if (name === 'quarters') {
    state.room = 'quarters';
    setFlag('gotBiscuit');
    setFlag('catFed');
    setFlag('gotKey');
    setFlag('gotHook');
    addItem('brassKey');
    addItem('hook');
    placePlayer(706, 546, -1);
    say([{ who: 'Wren', text: 'A brass key, under the rug. Miso, you knew all along.' }]);
    return;
  }
  if (name === 'cellar') {
    state.room = 'cellar';
    setFlag('gotBiscuit');
    setFlag('catFed');
    setFlag('gotKey');
    setFlag('gotMatches');
    setFlag('gotHook');
    setFlag('gotRope');
    setFlag('madeGrapple');
    setFlag('gotScissors');
    addItem('matches');
    addItem('grapple');
    addItem('scissors');
    placePlayer(640, 538, 1);
    say([{ who: 'Wren', text: 'Hook, rope, and a plan. Come here, oil can.' }]);
    return;
  }
  if (name === 'ending') {
    state.room = 'lamp';
    setFlag('gotMatches');
    setFlag('gotOil');
    setFlag('gotScissors');
    setFlag('wickTrimmed');
    setFlag('lampFilled');
    setFlag('lampLit');
    setFlag('readLogbook');
    addItem('matches');
    addItem('scissors');
    placePlayer(500, 542, 1);
    say([{ who: 'Wren', text: 'There she goes. Safe past the point, and dawn coming up gold.' }]);
    return;
  }
  // cover: the lamp room, mid-story — lamp dark, ship coming, satchel ready
  state.room = 'lamp';
  setFlag('gotMatches');
  setFlag('gotOil');
  setFlag('readLogbook');
  addItem('oilCan');
  addItem('matches');
  placePlayer(640, 544, -1);
  say([{ who: 'Wren', text: "The lamp's out — and the Meridian is due before dawn." }]);
}
