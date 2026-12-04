// Wordsprout — the rules of the game, with no drawing and no DOM.
//
// The twist: you never type a word from nothing. Each word must be the word
// before it with exactly one letter added somewhere — EAR grows to EARS,
// EARS to EARNS, EARNS to LEARNS. A vine ends when a word cannot grow any
// further; then a fresh seed sprouts and the clock keeps running.

import {
  DEEP_SEED_AT,
  DEEP_SEED_CHANCE,
  HINT_SECONDS,
  LETTER_BONUS,
  LETTER_HINT_COST,
  LETTER_HINT_SECONDS,
  ROUND_SECONDS,
  STREAK_BONUS,
  STREAK_BONUS_AT,
  STREAK_SURGE_AT,
  STREAK_SURGE_SECONDS,
  TIME_CAP,
  TIME_PER_WORD,
  WORD_HINT_COST,
  WRONG_TIME_COST,
} from './config.js';
import { DEEP_SEED_WORDS, SEED_WORDS, addedLetterIndex, childrenOf, growsFrom, isWord } from './words.js';

export function createGame(rng) {
  return {
    screen: 'start', // 'start' | 'play' | 'end'
    rng,
    score: 0,
    streak: 0,
    bestStreak: 0,
    timeLeft: ROUND_SECONDS,
    current: '',
    buffer: '',
    chain: [], // the words of the vine on screen, seed first
    vines: 0, // how many seeds this round has used
    wordsGrown: 0,
    longest: '',
    message: null, // { text, kind: 'good' | 'bad' | 'info', ttl }
    hint: null, // { word, ttl, level: 'letter' | 'word' }
    shakeT: 0,
    pendingSprout: 0, // seconds until a dead-end vine is replaced
    lastGain: 0,
    finalScore: 0,
  };
}

function say(state, text, kind, ttl = 2.2) {
  state.message = { text, kind, ttl };
}

/** Start a fresh round: reset everything and sprout the first seed. */
export function startRound(state) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.timeLeft = ROUND_SECONDS;
  state.wordsGrown = 0;
  state.longest = '';
  state.vines = 0;
  state.buffer = '';
  state.hint = null;
  state.lastGain = 0;
  state.screen = 'play';
  sprout(state);
  say(state, 'Grow the seed: add ONE letter to make a new word', 'info', 3.2);
}

/** Put a new seed word at the root of a fresh vine. Late in a round the
 * garden digs deeper: once enough words have grown, the seed may be one of
 * the longer deep seeds, whose chains run longer and pay more per word. */
export function sprout(state) {
  const pool = state.wordsGrown >= DEEP_SEED_AT && state.rng.next() < DEEP_SEED_CHANCE
    ? DEEP_SEED_WORDS
    : SEED_WORDS;
  let seed = state.rng.pick(pool);
  for (let tries = 0; tries < 8 && (seed === state.current || childrenOf(seed).length === 0); tries++) {
    seed = state.rng.pick(pool);
  }
  state.current = seed;
  state.chain = [seed];
  state.buffer = '';
  state.hint = null;
  state.pendingSprout = 0;
  state.vines += 1;
}

/** Score for growing `word` out of `base`: length, plus a bonus when the
 * added letter is an awkward one, plus a streak bonus once a run is going. */
export function gainFor(state, base, word) {
  const idx = addedLetterIndex(base, word);
  const added = idx >= 0 ? word[idx] : '';
  let gain = word.length * 10 + (LETTER_BONUS[added] || 0);
  const streak = state.streak + 1;
  if (streak >= STREAK_BONUS_AT) gain += (streak - STREAK_BONUS_AT + 1) * STREAK_BONUS;
  return gain;
}

/**
 * Try to grow the current word into the typed buffer. Returns one of
 * 'accepted', 'not-a-word', 'wrong-shape', 'empty', 'locked'.
 */
export function submit(state) {
  if (state.screen !== 'play' || state.pendingSprout > 0) return 'locked';
  const word = state.buffer.toLowerCase();
  if (word === '') return 'empty';
  if (!growsFrom(state.current, word)) {
    reject(state, `${word.toUpperCase()} is not ${state.current.toUpperCase()} plus one letter`);
    return 'wrong-shape';
  }
  if (!isWord(word)) {
    reject(state, `${word.toUpperCase()} is not in the garden word list`);
    return 'not-a-word';
  }
  const gain = gainFor(state, state.current, word);
  state.score += gain;
  state.lastGain = gain;
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const surging = state.streak >= STREAK_SURGE_AT;
  state.timeLeft = Math.min(TIME_CAP, state.timeLeft + TIME_PER_WORD + (surging ? STREAK_SURGE_SECONDS : 0));
  state.current = word;
  state.chain.push(word);
  state.buffer = '';
  state.hint = null;
  state.wordsGrown += 1;
  if (word.length > state.longest.length) state.longest = word;
  if (childrenOf(word).length === 0) {
    say(state, `${word.toUpperCase()} is a dead end — a new seed sprouts!`, 'info', 1.6);
    state.pendingSprout = 1.5;
  } else if (surging) {
    say(state, `+${gain} · streak surge +1s`, 'good', 1.1);
  } else {
    say(state, `+${gain}`, 'good', 1.1);
  }
  return 'accepted';
}

function reject(state, why) {
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_COST);
  state.shakeT = 0.35;
  say(state, why, 'bad', 2.4);
}

/**
 * Hints come in two strengths. The first press buys the cheap half of the
 * answer — the one letter a real growth adds, but not where it goes — and
 * pressing again while it is on screen upgrades it to the whole word.
 * Together they cost exactly what the old single hint cost.
 */
export function useHint(state) {
  if (state.screen !== 'play' || state.pendingSprout > 0) return false;
  if (state.hint && state.hint.level === 'word') return false;
  if (state.hint && state.hint.level === 'letter') {
    state.score = Math.max(0, state.score - WORD_HINT_COST);
    state.hint = { word: state.hint.word, ttl: HINT_SECONDS, level: 'word' };
    return true;
  }
  const kids = childrenOf(state.current);
  if (kids.length === 0) return false;
  state.score = Math.max(0, state.score - LETTER_HINT_COST);
  state.hint = { word: state.rng.pick(kids), ttl: LETTER_HINT_SECONDS, level: 'letter' };
  return true;
}

/** Advance timers. The round ends when the clock reaches zero. */
export function update(state, dt) {
  if (state.message) {
    state.message.ttl -= dt;
    if (state.message.ttl <= 0) state.message = null;
  }
  if (state.hint) {
    state.hint.ttl -= dt;
    if (state.hint.ttl <= 0) state.hint = null;
  }
  if (state.shakeT > 0) state.shakeT = Math.max(0, state.shakeT - dt);
  if (state.screen !== 'play') return;
  if (state.pendingSprout > 0) {
    state.pendingSprout -= dt;
    if (state.pendingSprout <= 0) sprout(state);
    return; // the clock pauses while a new seed sprouts
  }
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.finalScore = state.score;
    state.screen = 'end';
  }
}
