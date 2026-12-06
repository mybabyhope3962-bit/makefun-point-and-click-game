// Dialogue: a queue of spoken lines with a typewriter reveal. The speaker
// name is part of every line so the box always says who is talking — Wren,
// Miso the cat (in her own way), or the Keeper's logbook.

const CHARS_PER_SECOND = 55;

export const dialogue = {
  queue: [],
  current: null,
  shown: 0,
  onDone: null,
  instant: false,
};

/** Queue lines: [{ who, text }]. Calls onDone after the last line is dismissed. */
export function say(lines, onDone = null) {
  dialogue.queue = lines.slice();
  dialogue.onDone = onDone;
  nextLine();
}

function nextLine() {
  dialogue.current = dialogue.queue.length > 0 ? dialogue.queue.shift() : null;
  dialogue.shown = dialogue.instant && dialogue.current ? dialogue.current.text.length : 0;
  if (dialogue.current === null && dialogue.onDone !== null) {
    const done = dialogue.onDone;
    dialogue.onDone = null;
    done();
  }
}

export function dialogueActive() {
  return dialogue.current !== null;
}

export function updateDialogue(dt) {
  if (dialogue.current === null) return;
  dialogue.shown = Math.min(dialogue.current.text.length, dialogue.shown + CHARS_PER_SECOND * dt);
}

/** First press completes the line, the next moves on. Returns true if it consumed the press. */
export function advanceDialogue() {
  if (dialogue.current === null) return false;
  if (dialogue.shown < dialogue.current.text.length) {
    dialogue.shown = dialogue.current.text.length;
    return true;
  }
  nextLine();
  return true;
}

export function visibleText() {
  if (dialogue.current === null) return '';
  return dialogue.current.text.slice(0, Math.floor(dialogue.shown));
}

export function speakerName() {
  return dialogue.current === null ? '' : dialogue.current.who;
}
