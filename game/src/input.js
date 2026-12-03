// Wordsprout — player input: the physical keyboard, the on-screen keyboard
// and the buttons. Input only ever edits the buffer or asks the game to do
// something; all rules live in game.js.

import { keyboardLayout } from './config.js';
import { BTN } from './render.js';
import { sound } from './sound.js';

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** What a pointer press at stage coordinates (x, y) means right now. */
export function pressAt(state, x, y) {
  if (state.screen === 'start') return inRect(x, y, BTN.start) ? { type: 'start' } : null;
  if (state.screen === 'end') return inRect(x, y, BTN.again) ? { type: 'start' } : null;
  if (inRect(x, y, BTN.hint)) return { type: 'hint' };
  for (const key of keyboardLayout()) {
    if (inRect(x, y, key)) return { type: 'key', ch: key.ch };
  }
  return null;
}

/** Apply one letter, Backspace or Enter to the buffer during play. */
export function typeKey(state, ch) {
  if (state.screen !== 'play' || state.pendingSprout > 0) return null;
  if (ch === 'back') {
    state.buffer = state.buffer.slice(0, -1);
    return null;
  }
  if (ch === 'enter') return 'submit';
  if (/^[a-z]$/.test(ch) && state.buffer.length < state.current.length + 1) {
    state.buffer += ch;
    sound.key();
  }
  return null;
}

/** Wire a canvas to the game: returns nothing, mutates state via actions. */
export function attachInput(canvas, state, actions) {
  const toStage = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (event) => {
    sound.unlock();
    const { x, y } = toStage(event);
    const press = pressAt(state, x, y);
    if (!press) return;
    if (press.type === 'start') actions.start();
    else if (press.type === 'hint') actions.hint();
    else if (press.type === 'key' && typeKey(state, press.ch) === 'submit') actions.submit();
  });

  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    sound.unlock();
    if (state.screen !== 'play') {
      if (event.key === 'Enter' || event.key === ' ') actions.start();
      return;
    }
    if (event.key === 'Enter') {
      actions.submit();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      typeKey(state, 'back');
    } else if (event.key.toLowerCase() === 'h' && state.buffer === '') {
      actions.hint();
    } else if (/^[a-zA-Z]$/.test(event.key)) {
      typeKey(state, event.key.toLowerCase());
    }
  });
}
