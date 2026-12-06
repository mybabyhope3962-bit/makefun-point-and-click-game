// The three rooms of the lighthouse, their hotspots, and every puzzle.
// The chain is told by the story, not by trying everything on everything:
// feed the cat to move her off the rug, find the key she was hiding, open
// the desk for matches, lash hook to rope to reach the oil, trim the wick,
// fill the lamp, and only then strike a match.

import { state, flag, setFlag, hasItem, addItem, removeItem } from './state.js';

function line(who, text) {
  return { who, text };
}
function wren(text) {
  return line('Wren', text);
}
function miso(text) {
  return line('Miso', text);
}

export const ROOMS = {
  lamp: {
    name: 'The Lamp Room',
    hotspots: [
      { id: 'lamp', label: 'The great lamp', rect: { x: 536, y: 138, w: 208, h: 300 }, stand: { x: 640, y: 542 }, glint: { x: 640, y: 250 } },
      { id: 'window', label: 'Window over the point', rect: { x: 116, y: 84, w: 312, h: 284 }, stand: { x: 272, y: 534 }, glint: { x: 272, y: 200 } },
      { id: 'logbook', label: "Keeper's logbook", rect: { x: 876, y: 326, w: 208, h: 146 }, stand: { x: 980, y: 542 }, glint: { x: 980, y: 380 } },
      { id: 'hatchDown', label: 'Stairs down', rect: { x: 1096, y: 452, w: 150, h: 116 }, stand: { x: 1168, y: 546 }, glint: { x: 1168, y: 500 } },
    ],
  },
  quarters: {
    name: "Keeper's Quarters",
    hotspots: [
      { id: 'stairsUp', label: 'Stairs to the lamp room', rect: { x: 36, y: 176, w: 148, h: 298 }, stand: { x: 150, y: 540 }, glint: { x: 110, y: 300 } },
      { id: 'hook', label: 'Iron hook', rect: { x: 192, y: 238, w: 52, h: 74 }, stand: { x: 214, y: 524 }, glint: { x: 218, y: 272 }, visible: () => !flag('gotHook') },
      { id: 'cupboard', label: 'Cupboard', rect: { x: 262, y: 148, w: 150, h: 196 }, stand: { x: 336, y: 522 }, glint: { x: 336, y: 240 } },
      { id: 'bed', label: "Keeper's bed", rect: { x: 430, y: 322, w: 220, h: 150 }, stand: { x: 540, y: 542 }, glint: { x: 540, y: 392 } },
      { id: 'cat', label: 'Miso the cat', rect: () => (flag('catFed') ? { x: 468, y: 348, w: 112, h: 48 } : { x: 652, y: 428, w: 116, h: 84 }), stand: () => (flag('catFed') ? { x: 517, y: 538 } : { x: 710, y: 550 }), glint: () => (flag('catFed') ? { x: 517, y: 366 } : { x: 710, y: 462 }) },
      { id: 'rug', label: 'Woven rug', rect: { x: 566, y: 486, w: 300, h: 72 }, stand: { x: 716, y: 550 }, glint: { x: 716, y: 516 } },
      { id: 'drawer', label: 'Desk drawer', rect: { x: 912, y: 298, w: 262, h: 174 }, stand: { x: 1042, y: 542 }, glint: { x: 1042, y: 382 } },
      { id: 'stairsDown', label: 'Stairs to the cellar', rect: { x: 1152, y: 196, w: 110, h: 278 }, stand: { x: 1190, y: 540 }, glint: { x: 1206, y: 320 } },
    ],
  },
  cellar: {
    name: 'The Cellar',
    hotspots: [
      { id: 'stairsUp', label: 'Stairs up', rect: { x: 36, y: 176, w: 148, h: 298 }, stand: { x: 150, y: 540 }, glint: { x: 110, y: 300 } },
      { id: 'barrels', label: 'Salt barrels', rect: { x: 222, y: 296, w: 242, h: 186 }, stand: { x: 342, y: 542 }, glint: { x: 342, y: 380 } },
      { id: 'shelf', label: 'High shelf', rect: { x: 520, y: 118, w: 302, h: 128 }, stand: { x: 670, y: 534 }, glint: { x: 670, y: 180 } },
      { id: 'tin', label: 'Tool tin', rect: { x: 856, y: 354, w: 156, h: 118 }, stand: { x: 934, y: 542 }, glint: { x: 934, y: 406 } },
      { id: 'rope', label: 'Coil of rope', rect: { x: 1042, y: 426, w: 140, h: 88 }, stand: { x: 1112, y: 548 }, glint: { x: 1112, y: 466 }, visible: () => !flag('gotRope') },
    ],
  },
};

export function roomHotspots(roomId) {
  return ROOMS[roomId].hotspots.filter((h) => h.visible === undefined || h.visible());
}

export function hotspotRect(h) {
  return typeof h.rect === 'function' ? h.rect() : h.rect;
}
export function hotspotStand(h) {
  return typeof h.stand === 'function' ? h.stand() : h.stand;
}
export function hotspotGlint(h) {
  return typeof h.glint === 'function' ? h.glint() : h.glint;
}

/** Should this hotspot still sparkle? Only while it has something to give. */
export function hotspotGlints(h) {
  const done = {
    lamp: flag('lampLit'),
    cupboard: flag('gotBiscuit'),
    rug: flag('gotKey'),
    drawer: flag('gotMatches'),
    shelf: flag('gotOil'),
    tin: flag('gotScissors'),
    cat: flag('catFed'),
    barrels: flag('barrelMoved'),
    logbook: flag('readLogbook'),
    window: flag('lampLit'),
    bed: true,
  };
  return done[h.id] !== true;
}

export function objectiveFor() {
  if (flag('lampLit')) return 'The light holds. The Meridian is safe.';
  if (flag('wickTrimmed') && flag('lampFilled')) return 'Wick trimmed, lamp filled. Strike a match.';
  if (hasItem('oilCan') && hasItem('scissors') && hasItem('matches')) return 'Oil, scissors, matches — up to the lamp room.';
  if (hasItem('grapple') && !flag('gotOil')) return 'The grapple is ready. The oil can sits on the high shelf in the cellar.';
  if (hasItem('oilCan') && hasItem('matches')) return 'Oil in hand. The wick still wants trimming — wick scissors live in the cellar tool tin.';
  if (hasItem('scissors') && hasItem('matches')) return 'Scissors in hand. Now the oil can, up on the high shelf.';
  if (flag('gotMatches')) return 'Matches in hand. The lamp still needs oil and a trimmed wick — try the cellar.';
  if (flag('gotKey')) return 'A brass key. Something in this room must be locked.';
  if (flag('catFed')) return 'Miso has moved. What was she sitting on?';
  if (hasItem('biscuit')) return 'Miso guards the rug like it owes her money. Perhaps a bribe?';
  return 'The lamp is out and the Meridian is due before dawn. Start by looking around.';
}

export function hintFor() {
  if (flag('lampLit')) return [wren('It is done. Dawn is coming up over a quiet sea.')];
  if (flag('wickTrimmed') && flag('lampFilled')) return [wren('Everything is ready. Select the matches and use them on the lamp.')];
  if (flag('lampFilled')) return [wren('The lamp is full of oil, but the wick is a charred mess. The wick scissors from the cellar tin should fix that.')];
  if (flag('wickTrimmed')) return [wren('Wick trimmed. Now the lamp needs oil — the can sits on the high shelf in the cellar.')];
  if (hasItem('oilCan') && hasItem('scissors')) return [wren('Oil and scissors both. The lamp wants the scissors first, then the oil, then a match.')];
  if (hasItem('grapple')) return [wren('Hook and rope, lashed together. That oil can on the high shelf had better watch out.')];
  if (hasItem('hook') && hasItem('rope')) return [wren('A hook and a rope. Select one, then click the other in my satchel to lash them together.')];
  if (flag('gotMatches')) return [wren('The note said: oil on the high shelf in the cellar, wick scissors in the tool tin. The shelf is too high to reach bare-handed.')];
  if (flag('gotKey')) return [wren('A brass key, and a desk with a locked drawer. Some locks explain themselves.')];
  if (flag('catFed')) return [wren('Miso has retired to the bed, full of biscuit and dignity. The rug is mine to search now.')];
  if (hasItem('biscuit')) return [wren('Miso is sitting on the rug with great purpose. Select the biscuit and offer it to her.')];
  return [wren('The cupboard first. Keeper Aldous keeps everything useful within arm\'s reach of the kettle — and Miso is watching that rug.')];
}

/** Combine two satchel items. Returns dialogue lines, or null if they do not combine. */
export function combineItems(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'hook+rope') {
    removeItem('hook');
    removeItem('rope');
    addItem('grapple');
    setFlag('madeGrapple');
    return [
      wren('Hook, meet rope. Rope, meet hook.'),
      wren('There — a grapple. Aldous would call that "keeper\'s ingenuity". Miso would call it a toy.'),
    ];
  }
  return null;
}

/**
 * Interact with a hotspot, optionally using the selected item.
 * Returns { lines, goto, ending, sound } — the caller plays it out.
 */
export function interact(hotspotId, itemId) {
  const room = state.room;
  if (room === 'lamp') return interactLamp(hotspotId, itemId);
  if (room === 'quarters') return interactQuarters(hotspotId, itemId);
  return interactCellar(hotspotId, itemId);
}

function interactLamp(id, item) {
  if (id === 'hatchDown') return { lines: [], goto: 'quarters' };
  if (id === 'window') {
    if (flag('lampLit')) return { lines: [wren('There she goes, turning for the harbour mouth, her lights steady. We did that. Well — I did that. Miso supervised.')] };
    const stage = (flag('gotMatches') ? 1 : 0) + (flag('gotOil') ? 1 : 0) + (flag('gotScissors') ? 1 : 0);
    const words = [
      'Out past the point, a ship\'s lights. The Meridian, riding the storm in. Without our light she will find the reef the hard way.',
      'Closer now. I can see her riding lights through the rain. Hurry, Wren.',
      'She is feeling her way along the coast, slow and careful. She is waiting for us to do our job.',
      'Any moment now she will turn for the harbour mouth — and she needs the light to do it.',
    ];
    return { lines: [wren(words[Math.min(stage, 3)])] };
  }
  if (id === 'logbook') {
    setFlag('readLogbook');
    return {
      lines: [
        line('Logbook', '"Third night of storm. Lamp oil in the cellar, on the high shelf where Miso cannot knock it. Wick scissors in the tool tin. Matches in my desk — key under the rug, where Miso keeps it warm."'),
        line('Logbook', '"If the lamp fails: trim the wick first, then fill, then light. In that order, apprentice. — A."'),
        wren('Trim, fill, light. And the key is under Miso. Of course it is.'),
      ],
    };
  }
  if (id === 'lamp') {
    if (flag('lampLit')) return { lines: [wren('Steady and bright. Look at that beam go.')] };
    if (item === 'scissors') {
      if (flag('wickTrimmed')) return { lines: [wren('The wick is already trimmed to a clean edge. Any more and there will be nothing left to burn.')] };
      setFlag('wickTrimmed');
      return { lines: [wren('Snip. Snip. The charred crust comes away and the wick stands clean and even.'), wren('One job done. Now it wants oil.')], sound: 'snip' };
    }
    if (item === 'oilCan') {
      if (flag('lampFilled')) return { lines: [wren('Full to the brim already. One more drop and we will be mopping.')] };
      setFlag('lampFilled');
      removeItem('oilCan');
      return { lines: [wren('Glug… glug… The reservoir fills, and the whole room smells of lamp oil and competence.')], sound: 'pour' };
    }
    if (item === 'matches') {
      if (!flag('wickTrimmed')) return { lines: [wren('Not yet. The wick is a blackened crust — a match would only smoke. Trim it first, the way the logbook says.')] };
      if (!flag('lampFilled')) return { lines: [wren('A dry lamp and a precious match make a very short story. Oil first.')] };
      setFlag('lampLit');
      return {
        lines: [
          wren('Trimmed. Filled. Now — breathe, Wren.'),
          wren('Strike… catch… yes. YES. Look at her go!'),
          miso('(Somewhere below, a cat decides this was her idea all along.)'),
        ],
        ending: true,
        sound: 'match',
      };
    }
    if (item) return { lines: [wren('The lamp has no use for that. It wants three things: a trimmed wick, a belly full of oil, and a match.')] };
    const needs = [];
    if (!flag('wickTrimmed')) needs.push('the wick is charred black');
    if (!flag('lampFilled')) needs.push('the reservoir is bone dry');
    return {
      lines: [
        wren(needs.length > 0 ? `The great lamp, cold and dark. ${needs.join(', and ')}.` : 'Trimmed and filled. All she wants now is a match.'),
        wren('Trim, fill, light. The logbook was very clear about the order.'),
      ],
    };
  }
  return { lines: [] };
}

function interactQuarters(id, item) {
  if (id === 'stairsUp') return { lines: [], goto: 'lamp' };
  if (id === 'stairsDown') return { lines: [], goto: 'cellar' };
  if (id === 'hook') {
    setFlag('gotHook');
    addItem('hook');
    return { lines: [wren('The iron hook from beside the door. For hauling crates — or, tonight, for reaching things.')], sound: 'pickup' };
  }
  if (id === 'cupboard') {
    if (!flag('gotBiscuit')) {
      setFlag('gotBiscuit');
      addItem('biscuit');
      return { lines: [wren('Oat biscuits, tea, and a tin labelled "DO NOT FEED THE CAT (she knows why)".'), wren('I will take one biscuit. For negotiations.')], sound: 'pickup' };
    }
    return { lines: [wren('Tea, biscuits, and Aldous\'s emergency plum jam. The jam can wait for a happier night.')] };
  }
  if (id === 'bed') {
    if (flag('catFed')) return { lines: [wren('Miso, asleep on the Keeper\'s pillow, radiating biscuit-scented triumph.'), miso('Mrrp.')] };
    return { lines: [wren('Aldous\'s bed, neatly made, hospital corners. He would haunt me if I so much as sat on it.')] };
  }
  if (id === 'cat') {
    if (item === 'biscuit') {
      removeItem('biscuit');
      setFlag('catFed');
      return {
        lines: [
          wren('A treaty, Miso. One biscuit, and the rug is mine.'),
          miso('Mrrrow. (She accepts the terms, eats with enormous dignity, and relocates to the bed.)'),
          wren('Pleasure doing business with you.'),
        ],
        sound: 'meow',
      };
    }
    if (flag('catFed')) {
      if (flag('lampLit')) return { lines: [miso('Prrrr. (Translation: the light was her idea, the biscuit was adequate, you may continue.)')] };
      return { lines: [miso('Mrrp. (She remembers the biscuit. She also remembers the rug, and is choosing not to care.)'), wren('Good. Stay bought, Miso.')] };
    }
    if (item) return { lines: [miso('Mrr. (She inspects the offering and finds it is not food. The rug remains hers.)')] };
    return {
      lines: [
        wren('Miso. You are sitting on that rug like it owes you money.'),
        miso('Mrow. (It is warm. It is hers. These are the facts.)'),
        wren('There has to be something under there. Cats always sit on the important thing.'),
      ],
      sound: 'meow',
    };
  }
  if (id === 'rug') {
    if (!flag('catFed')) return { lines: [wren('I could try to lift the rug, but Miso is sitting on it with the full weight of her authority.'), miso('Mrr.')] };
    if (!flag('gotKey')) {
      setFlag('gotKey');
      addItem('brassKey');
      return { lines: [wren('Under the rug — a brass key, still warm. Miso, you sly old vault.'), wren('Now, what does a keeper lock up? His desk, probably.')], sound: 'pickup' };
    }
    return { lines: [wren('Just floorboards and a little cat hair. The rug has given up its secret.')] };
  }
  if (id === 'drawer') {
    if (flag('gotMatches')) return { lines: [wren('The drawer holds Aldous\'s spare spectacles and a very stern note about plum jam. Nothing more tonight.')] };
    if (item === 'brassKey') {
      setFlag('gotMatches');
      addItem('matches');
      return {
        lines: [
          wren('The key turns with a satisfied click. Matches — and a note in Aldous\'s hand.'),
          line('Note', '"Oil on the high shelf in the cellar. Wick scissors in the tool tin. Trim, fill, light. Do not let Miso supervise. — A."'),
          wren('The cellar, then. Mind the stairs, mind the cat.'),
        ],
        sound: 'unlock',
      };
    }
    if (item) return { lines: [wren('That will not open a locked drawer. The keyhole is small, brass, and smug.')] };
    return { lines: [wren('Locked. Aldous locks everything except his opinions. There must be a key somewhere — keepers hide keys close.')] };
  }
  return { lines: [] };
}

function interactCellar(id, item) {
  if (id === 'stairsUp') return { lines: [], goto: 'quarters' };
  if (id === 'barrels') {
    if (!flag('barrelMoved')) {
      setFlag('barrelMoved');
      return { lines: [wren('Salt pork, pickled onions, and — behind the barrel — one of Aldous\'s boots, full of seawater. How?'), wren('Some mysteries the logbook does not cover.')] };
    }
    return { lines: [wren('The boot remains. The sea keeps its secrets, and so does Aldous.')] };
  }
  if (id === 'rope') {
    setFlag('gotRope');
    addItem('rope');
    return { lines: [wren('A coil of good tarred rope. Everything in a lighthouse is rope, oil, or cat. Sometimes all three.')], sound: 'pickup' };
  }
  if (id === 'tin') {
    if (!flag('gotScissors')) {
      setFlag('gotScissors');
      addItem('scissors');
      return { lines: [wren('The tool tin: screws, a stub of candle, and the wick scissors, sharp as gossip.'), wren('Trim first. The logbook was clear.')], sound: 'pickup' };
    }
    return { lines: [wren('Screws and a candle stub. The scissors were the prize.')] };
  }
  if (id === 'shelf') {
    if (flag('gotOil')) return { lines: [wren('The high shelf, now holding only dust and a faint ring where the oil can stood.')] };
    if (item === 'grapple') {
      setFlag('gotOil');
      addItem('oilCan');
      return {
        lines: [
          wren('Swing… hook… and — got you. Come here, oil can.'),
          wren('Heavy and full. The lamp is going to love this.'),
        ],
        sound: 'pickup',
      };
    }
    if (item === 'hook') return { lines: [wren('The hook alone is too short, and my arms are not getting longer. It wants a rope on the end of it.')] };
    if (item === 'rope') return { lines: [wren('A rope with nothing on the end just tickles the shelf. It wants a hook.')] };
    if (item) return { lines: [wren('That will not reach the shelf. I need something long with a hook on it — or I need to grow.')] };
    return { lines: [wren('The lamp-oil can, up on the high shelf where — per the logbook — Miso cannot knock it. Also where I cannot reach it. Aldous plans for cats, not apprentices.')] };
  }
  return { lines: [] };
}
