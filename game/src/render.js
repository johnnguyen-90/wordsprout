// Wordsprout — everything the player sees, drawn on a 1280x720 canvas.
// No images and no fonts to load: tiles, leaves and panels are canvas
// shapes, text is a system font stack, so the game works fully offline.

import { INK, KEY_AREA, STAGE_H, STAGE_W, keyboardLayout } from './config.js';
import { addedLetterIndex, childrenOf } from './words.js';

export const BTN = {
  start: { x: 490, y: 512, w: 300, h: 64 },
  again: { x: 490, y: 528, w: 300, h: 60 },
  hint: { x: 1108, y: 258, w: 148, h: 52 },
};

const FONT = '"Trebuchet MS", Verdana, Geneva, sans-serif';

function text(ctx, str, x, y, size, color, align = 'center', weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function background(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, INK.bgTop);
  g.addColorStop(1, INK.bgBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  // Distant hills and a few quiet leaves, so the stage never feels bare.
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath();
  ctx.ellipse(180, 760, 520, 190, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(1130, 780, 620, 220, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  leaf(ctx, 70, 90, 26, -0.6, 'rgba(143,209,79,0.25)');
  leaf(ctx, 1215, 120, 30, 0.7, 'rgba(143,209,79,0.20)');
  leaf(ctx, 1180, 640, 22, -0.4, 'rgba(143,209,79,0.18)');
  leaf(ctx, 96, 660, 20, 0.5, 'rgba(143,209,79,0.18)');
}

/** A row of letter tiles centred at cx. `hot` marks one tile index gold. */
function tiles(ctx, word, cx, y, size, { hot = -1, dim = false, gap = 8 } = {}) {
  const total = word.length * size + (word.length - 1) * gap;
  let x = cx - total / 2;
  [...word].forEach((ch, i) => {
    roundRect(ctx, x, y - size / 2, size, size, 10);
    ctx.fillStyle = i === hot ? INK.gold : INK.tile;
    if (dim) ctx.fillStyle = '#cfd6bd';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = i === hot ? '#c79a2d' : INK.tileEdge;
    ctx.stroke();
    text(ctx, ch.toUpperCase(), x + size / 2, y + 3, size * 0.58, INK.tileInk);
    x += size + gap;
  });
  return total;
}

function button(ctx, rect, label, accent = INK.leaf) {
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fillStyle = accent;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK.leafDark;
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 2, 26, '#ffffff');
}

function drawStart(ctx, state) {
  background(ctx);
  text(ctx, 'WORDSPROUT', STAGE_W / 2, 108, 88, INK.cream);
  leaf(ctx, 972, 66, 30, -0.5, INK.sprout);
  leaf(ctx, 1006, 84, 22, 0.4, INK.leaf);
  text(ctx, 'The word game where every word grows out of the last one', STAGE_W / 2, 178, 27, INK.dim, 'center', 400);

  // The twist, shown not told: one chain of tiles, centred as a group.
  const chain = ['ear', 'ears', 'earns', 'learns'];
  const size = 44;
  const gap = 8;
  const arrow = 52;
  const widths = chain.map((w) => w.length * size + (w.length - 1) * gap);
  const total = widths.reduce((a, b) => a + b, 0) + arrow * (chain.length - 1);
  let x = (STAGE_W - total) / 2;
  chain.forEach((w, i) => {
    tiles(ctx, w, x + widths[i] / 2, 258, size, { hot: i === 0 ? -1 : addedLetterIndex(chain[i - 1], w), gap });
    x += widths[i];
    if (i < chain.length - 1) {
      text(ctx, '→', x + arrow / 2, 258, 34, INK.gold);
      x += arrow;
    }
  });

  text(ctx, 'Add exactly ONE letter — anywhere — to grow a new word.', STAGE_W / 2, 348, 25, INK.cream, 'center', 400);
  text(ctx, 'Every grown word scores points and buys time back. A wrong word costs 1 second and your streak.', STAGE_W / 2, 388, 25, INK.cream, 'center', 400);
  text(ctx, 'Awkward added letters (J Q X Z K V W Y) pay bonuses. Streaks pay more — at x4 they add +1s a word.', STAGE_W / 2, 428, 25, INK.cream, 'center', 400);
  text(ctx, 'Stuck? A hint sells the letter to add for 8 points, the whole word for 12 more. You have 90 seconds.', STAGE_W / 2, 468, 25, INK.cream, 'center', 400);

  button(ctx, BTN.start, 'START GROWING');
  text(ctx, 'Type on your keyboard or tap the letter keys', STAGE_W / 2, 636, 21, INK.dim, 'center', 400);
}

function drawHud(ctx, state) {
  text(ctx, `SCORE ${state.score}`, 36, 44, 30, INK.cream, 'left');
  // Clock: a bar that drains, and the seconds as a number.
  const barX = 470;
  const barW = 340;
  roundRect(ctx, barX, 28, barW, 30, 15);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, state.timeLeft / 99));
  if (frac > 0) {
    roundRect(ctx, barX, 28, barW * frac, 30, 15);
    ctx.fillStyle = state.timeLeft <= 10 ? INK.red : INK.sprout;
    ctx.fill();
  }
  text(ctx, `${Math.ceil(state.timeLeft)}s`, barX + barW + 22, 44, 30, state.timeLeft <= 10 ? INK.red : INK.cream, 'left');
  const streak = state.streak >= 2 ? `STREAK x${state.streak}` : '';
  text(ctx, streak, STAGE_W - 36, 44, 30, INK.gold, 'right');
}

function drawChain(ctx, state) {
  // The vine so far, as a stem up the left side with a leaf per word.
  const words = state.chain.slice(-9);
  const baseY = 470;
  ctx.strokeStyle = INK.leafDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(52, baseY);
  ctx.lineTo(52, baseY - (words.length - 1) * 42);
  ctx.stroke();
  words.forEach((w, i) => {
    const y = baseY - i * 42;
    leaf(ctx, 52, y, 15, i % 2 ? 0.5 : -0.5, i === words.length - 1 ? INK.sprout : INK.leaf);
    const isCurrent = i === words.length - 1;
    text(ctx, w.toUpperCase(), 78, y, isCurrent ? 25 : 21, isCurrent ? INK.cream : INK.dim, 'left', isCurrent ? 700 : 400);
  });
  if (state.vines > 0) text(ctx, `vine ${state.vines}`, 52, baseY + 34, 18, INK.dim, 'left', 400);
}

function drawPlay(ctx, state, now) {
  background(ctx);
  drawHud(ctx, state);
  drawChain(ctx, state);

  const shake = state.shakeT > 0 ? Math.sin(now * 70) * 7 * state.shakeT : 0;

  // The word to grow, big in the middle.
  text(ctx, 'GROW THIS WORD', STAGE_W / 2, 108, 21, INK.dim);
  const size = state.current.length > 7 ? 58 : 68;
  tiles(ctx, state.current, STAGE_W / 2 + shake, 168, size);
  const kids = childrenOf(state.current).length;
  text(ctx, kids === 1 ? 'it can grow 1 way' : `it can grow ${kids} ways`, STAGE_W / 2, 228, 20, INK.dim, 'center', 400);

  // What the player is typing.
  if (state.buffer) {
    tiles(ctx, state.buffer, STAGE_W / 2 + shake, 292, 54, { hot: addedLetterIndex(state.current, state.buffer) });
  } else {
    text(ctx, 'type the grown word, then press Enter', STAGE_W / 2, 292, 23, 'rgba(244,241,222,0.45)', 'center', 400);
  }

  if (state.hint) {
    const idx = addedLetterIndex(state.current, state.hint.word);
    text(ctx, 'hint', 330, 356, 20, INK.gold, 'right', 400);
    if (state.hint.level === 'letter') {
      // The cheap hint: the letter a growth adds, never where it goes.
      const letter = idx >= 0 ? state.hint.word[idx].toUpperCase() : '?';
      text(ctx, `one growth adds the letter ${letter}`, STAGE_W / 2, 356, 25, INK.gold, 'center', 400);
    } else {
      tiles(ctx, state.hint.word, STAGE_W / 2, 356, 40, { hot: idx, dim: true });
    }
  }

  if (state.message) {
    const m = state.message;
    const color = m.kind === 'good' ? INK.sprout : m.kind === 'bad' ? INK.red : INK.gold;
    text(ctx, m.text, STAGE_W / 2, 420, m.kind === 'good' ? 40 : 26, color);
  }

  const hintLabel = state.hint
    ? state.hint.level === 'letter' ? 'WORD -12' : 'HINT'
    : 'LETTER -8';
  button(ctx, BTN.hint, hintLabel, INK.key);
  drawKeyboard(ctx, state);
}

function drawKeyboard(ctx, state) {
  for (const key of keyboardLayout()) {
    roundRect(ctx, key.x, key.y, key.w, key.h, 10);
    const pressed = state.buffer.endsWith(key.ch) && key.ch.length === 1;
    ctx.fillStyle = pressed ? INK.leaf : INK.key;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = INK.keyEdge;
    ctx.stroke();
    const label = key.ch === 'back' ? '⌫' : key.ch === 'enter' ? 'ENTER' : key.ch.toUpperCase();
    text(ctx, label, key.x + key.w / 2, key.y + key.h / 2 + 2, key.ch === 'enter' ? 17 : 24, INK.cream);
  }
  text(ctx, 'tap a letter, then ENTER to grow', KEY_AREA.x + KEY_AREA.w / 2, KEY_AREA.y + KEY_AREA.h + 24, 18, INK.dim, 'center', 400);
}

function drawEnd(ctx, state) {
  background(ctx);
  roundRect(ctx, 340, 96, 600, 528, 22);
  ctx.fillStyle = INK.panel;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = INK.leafDark;
  ctx.stroke();
  text(ctx, "TIME'S UP!", STAGE_W / 2, 168, 54, INK.cream);
  text(ctx, `${state.finalScore}`, STAGE_W / 2, 258, 92, INK.gold);
  text(ctx, 'points', STAGE_W / 2, 322, 22, INK.dim, 'center', 400);
  const rows = [
    ['Words grown', `${state.wordsGrown}`],
    ['Longest word', state.longest ? state.longest.toUpperCase() : '—'],
    ['Best streak', `x${state.bestStreak}`],
    ['Vines planted', `${state.vines}`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 386 + i * 40;
    text(ctx, label, 420, y, 24, INK.dim, 'left', 400);
    text(ctx, value, 860, y, 24, INK.cream, 'right');
  });
  button(ctx, BTN.again, 'GROW AGAIN');
}

export function draw(ctx, state, now) {
  if (state.screen === 'start') drawStart(ctx, state);
  else if (state.screen === 'play') drawPlay(ctx, state, now);
  else drawEnd(ctx, state);
}
