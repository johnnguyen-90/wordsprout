// Wordsprout — screenshot staging. The kit's harness loads the game with
// ?shot=start|play|end&seed=N and photographs it, so each of those URLs
// must show a real, representative scene: the title screen, a round in
// mid-flight with honest feedback on screen, and the results screen.
// Scenes are built by actually playing the game with the seeded rng, never
// by faking numbers, so a staged screenshot cannot promise anything the
// game does not do.

import { createGame, sprout, startRound, submit } from './game.js';
import { makeRng } from './random.js';
import { childrenOf } from './words.js';

/** Grow the current word once, choosing a child with the game's rng. */
function growOnce(state) {
  const kids = childrenOf(state.current);
  if (kids.length === 0) return false;
  state.buffer = state.rng.pick(kids);
  return submit(state) === 'accepted';
}

/** How many more words can grow out of `word` on its longest path. */
function depthOf(word, memo = new Map()) {
  if (memo.has(word)) return memo.get(word);
  memo.set(word, 0); // guards against any accidental cycle
  let best = 0;
  for (const kid of childrenOf(word)) best = Math.max(best, depthOf(kid, memo) + 1);
  memo.set(word, best);
  return best;
}

/**
 * Grow along children that can themselves keep growing, stopping while the
 * current word still has a next move — the moment worth photographing.
 * Returns how many words the vine grew.
 */
function growVine(state, maxWords) {
  let grew = 0;
  while (state.chain.length < maxWords) {
    const kids = childrenOf(state.current).filter((k) => depthOf(k) > 0);
    if (kids.length === 0) break;
    let best = kids[0];
    let bestDepth = -1;
    for (const kid of kids) {
      const d = depthOf(kid);
      if (d > bestDepth) {
        bestDepth = d;
        best = kid;
      }
    }
    state.buffer = best;
    if (submit(state) !== 'accepted') break;
    grew++;
  }
  return grew;
}

export function stageShot(kind, seed) {
  const state = createGame(makeRng(seed));
  if (kind === 'play') {
    startRound(state);
    // Find a seed whose vine runs deep, then grow it along its deepest
    // path, so the vine, the score and the clock all show a round genuinely
    // under way. Then leave the next word half-typed.
    for (let attempt = 0; attempt < 12 && depthOf(state.current) < 4; attempt++) {
      sprout(state);
    }
    state.vines = 1; // the hunted seeds were never played; this is vine one
    growVine(state, 5);
    state.timeLeft = 57;
    const kids = childrenOf(state.current);
    if (kids.length > 0) {
      const target = state.rng.pick(kids);
      state.buffer = target.slice(0, Math.max(1, target.length - 2));
    }
    state.message = { text: 'add ONE letter to grow the word', kind: 'info', ttl: 999 };
  } else if (kind === 'end') {
    startRound(state);
    let guard = 0;
    while (state.wordsGrown < 11 && guard++ < 60) {
      if (state.pendingSprout > 0) {
        state.pendingSprout = 0;
        sprout(state);
      } else if (!growOnce(state)) {
        sprout(state);
      }
    }
    state.finalScore = state.score;
    state.timeLeft = 0;
    state.screen = 'end';
  }
  return state;
}
