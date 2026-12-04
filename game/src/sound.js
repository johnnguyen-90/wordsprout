// Wordsprout — tiny synthesized sounds. No audio files: every effect is a
// short oscillator blip shaped by an envelope, made with the Web Audio API.
// The context is created lazily on the first user gesture, as browsers
// require, and every call is safe when audio is unavailable.

let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, at, dur, type = 'sine', gain = 0.12) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  /** Unlock audio from a click or keypress. */
  unlock() {
    audio();
  },
  key() {
    blip(660, 0, 0.05, 'triangle', 0.05);
  },
  accept(streak = 0) {
    // The chime climbs as a streak builds: a semitone at x3, two at x5,
    // four at x8 — a run sounds hotter the longer it survives.
    const steps = streak >= 8 ? 4 : streak >= 5 ? 2 : streak >= 3 ? 1 : 0;
    const lift = 2 ** (steps / 12);
    blip(523.25 * lift, 0, 0.12, 'sine', 0.12);
    blip(783.99 * lift, 0.07, 0.16, 'sine', 0.12);
  },
  reject() {
    blip(160, 0, 0.16, 'sawtooth', 0.07);
  },
  sprout() {
    blip(392, 0, 0.1, 'triangle', 0.1);
    blip(587.33, 0.06, 0.14, 'triangle', 0.1);
  },
  tick() {
    blip(1046.5, 0, 0.05, 'square', 0.05);
  },
  fanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, i * 0.11, 0.22, 'triangle', 0.11));
  },
};
