// Wordsprout — entry point. Wires the canvas, the input and the clock
// together, and handles the kit's screenshot mode: with ?shot=...&seed=N
// the game stages that scene, paints it twice and sets window.__shotReady
// so the harness knows the photograph is ready.

import { createGame, startRound, submit, update, useHint } from './game.js';
import { attachInput } from './input.js';
import { makeRng } from './random.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { sound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '1', 10);
const seed = Number.isFinite(seedParam) ? seedParam : 1;

const state = shot
  ? stageShot(shot, seed)
  : createGame(makeRng((Date.now() % 2147483647) + 1));

const actions = {
  start() {
    startRound(state);
    sound.sprout();
  },
  submit() {
    const before = state.screen;
    const result = submit(state);
    if (result === 'accepted') sound.accept(state.streak);
    else if (result === 'not-a-word' || result === 'wrong-shape') sound.reject();
    if (before === 'play' && state.screen === 'end') sound.fanfare();
  },
  hint() {
    if (useHint(state)) sound.key();
  },
};

if (!shot) attachInput(canvas, state, actions);

if (shot) {
  // Screenshot mode: no clock, no input — stage, paint twice, signal.
  requestAnimationFrame(() => {
    draw(ctx, state, 0);
    requestAnimationFrame(() => {
      draw(ctx, state, 0);
      window.__shotReady = true;
    });
  });
} else {
  let last = performance.now();
  let lastSecond = Math.ceil(state.timeLeft);
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const wasScreen = state.screen;
    update(state, dt);
    if (state.screen === 'play') {
      const second = Math.ceil(state.timeLeft);
      if (second !== lastSecond && second <= 5 && second > 0) sound.tick();
      lastSecond = second;
    }
    if (wasScreen === 'play' && state.screen === 'end') sound.fanfare();
    draw(ctx, state, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
