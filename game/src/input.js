// Input: pointer position in the game's 1280x720 logical space, clicks,
// and the keyboard (arrows walk, E interacts, Space talks, Esc puts things
// down, M mutes). Everything funnels into callbacks main.js provides.

import { VIEW } from './state.js';

export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    handlers.onHover(p.x, p.y, event.clientX, event.clientY);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    handlers.onPress(p.x, p.y, event.button);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    handlers.onKey(event.code, true);
  });
  window.addEventListener('keyup', (event) => handlers.onKey(event.code, false));
}
