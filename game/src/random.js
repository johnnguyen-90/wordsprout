// Wordsprout — a small seeded random number generator (mulberry32).
// A round can be replayed exactly from its seed, which is what makes the
// screenshot staging deterministic: same seed, same seeds, same vines.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Wrap a raw generator with the helpers the game actually calls. */
export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    /** Integer in [0, n). */
    int(n) {
      return Math.floor(next() * n);
    },
    /** One element of a non-empty array. */
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}
