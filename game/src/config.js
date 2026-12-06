// Wordsprout — shared constants: stage size, timing, scoring and the
// on-screen keyboard layout. Every other module reads from here so the
// numbers that balance the game live in exactly one place.

export const STAGE_W = 1280;
export const STAGE_H = 720;

export const ROUND_SECONDS = 90;   // a round starts with this much time
export const TIME_PER_WORD = 2.25; // seconds added for each accepted word (v3: a slightly more generous garden — a steady grower now just about holds the clock, so a round is lost to dead ends and misses, not to arithmetic)
export const TIME_CAP = 99;        // the clock never holds more than this
export const WRONG_TIME_COST = 1;  // seconds lost for a rejected word (v3: a miss already costs the streak; one second is sting enough)
export const LETTER_HINT_COST = 8;  // points for a hint naming only the letter to add
export const WORD_HINT_COST = 12;   // extra points to upgrade it to the whole word
export const HINT_SECONDS = 3;      // how long a full-word hint stays on screen
export const LETTER_HINT_SECONDS = 4; // how long a letter hint stays on screen

// Points for the one letter a grown word adds: common letters are free,
// awkward ones pay a bonus, which rewards steering a vine toward them.
export const LETTER_BONUS = {
  j: 15, q: 15, x: 15, z: 15,
  k: 5, v: 5, w: 5, y: 5,
};
export const STREAK_BONUS_AT = 3;  // streak length that starts paying
export const STREAK_BONUS = 5;     // extra points per streak step past it
export const STREAK_SURGE_AT = 4;  // at this streak a grown word also buys time (v3: the surge kicks in a beat earlier, so a warming run feels it sooner)
export const STREAK_SURGE_SECONDS = 1; // the extra seconds a surging streak pays

export const DEEP_SEED_AT = 10;    // words grown before longer seeds can sprout
export const DEEP_SEED_CHANCE = 0.5; // chance a late vine starts from a deep seed

// Colours of the garden at dusk.
export const INK = {
  bgTop: '#12291c',
  bgBottom: '#1d4229',
  panel: '#0d1f14',
  leaf: '#3f9e4d',
  leafDark: '#2b7038',
  sprout: '#8fd14f',
  cream: '#f4f1de',
  dim: '#b9c4a8',
  gold: '#f2c14e',
  red: '#e4572e',
  tile: '#f4f1de',
  tileEdge: '#c9c39a',
  tileInk: '#22331f',
  key: '#274435',
  keyEdge: '#3c5c49',
};

// On-screen keyboard: three letter rows plus Backspace and Enter flanking
// the bottom row. Rects are computed once and shared by the renderer (which
// draws them) and the input handler (which hit-tests them).
export const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
export const KEY_AREA = { x: 190, y: 502, w: 900, h: 176 };
export const KEY_GAP = 8;

export function keyboardLayout() {
  const { x, y, w } = KEY_AREA;
  const keys = [];
  const rowH = 52;
  KEY_ROWS.forEach((row, r) => {
    const n = row.length + (r === 2 ? 2 : 0); // bottom row adds ⌫ and Enter
    const kw = (w - KEY_GAP * (n - 1)) / n;
    let cx = x;
    const cy = y + r * (rowH + KEY_GAP);
    const push = (ch, wide) => {
      const width = wide ? kw * 1.0 : kw;
      keys.push({ ch, x: cx, y: cy, w: width, h: rowH });
      cx += width + KEY_GAP;
    };
    if (r === 2) push('back', false);
    for (const ch of row) push(ch, false);
    if (r === 2) push('enter', false);
  });
  return keys;
}
