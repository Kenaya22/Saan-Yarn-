import { engine, mtof } from './engine';

// MIDI note numbers: C5 = 72.

/** Soft UI tap. */
export function playTap() {
  engine.sfx((t) => {
    engine.tone(mtof(84), t, 0.05, { type: 'triangle', gain: 0.12, release: 0.05 });
  });
}

/** Bright rising chime; climbs higher as the combo grows. */
export function playCorrect(streak = 1) {
  engine.sfx((t) => {
    const lift = Math.min(streak - 1, 4) * 2; // +2 semitones per combo step, max +8
    const notes = [72, 76, 79, 84].map((n) => n + lift);
    notes.forEach((n, i) => engine.mallet(mtof(n), t + i * 0.07, 0.22, undefined, 0.5));
    engine.tone(mtof(notes[3] + 12), t + 0.28, 0.5, { type: 'sine', gain: 0.08, release: 0.5 });
    engine.noise(t + 0.25, 0.35, { gain: 0.05, from: 6000, to: 12000, type: 'highpass' });
  });
}

/** Low, short "nope" — two descending buzzy notes, softened. */
export function playWrong() {
  engine.sfx((t) => {
    engine.tone(mtof(52), t, 0.14, { type: 'square', gain: 0.1, release: 0.14, lowpass: 900 });
    engine.tone(mtof(47), t + 0.13, 0.26, {
      type: 'square',
      gain: 0.11,
      release: 0.26,
      lowpass: 700,
      glideTo: mtof(45),
    });
  });
}

/** Whoosh + soft ding when a new clue slides in. */
export function playReveal() {
  engine.sfx((t) => {
    engine.noise(t, 0.28, { gain: 0.12, from: 600, to: 4000 });
    engine.mallet(mtof(81), t + 0.18, 0.1, undefined, 0.3);
  });
}

/** Woodblock tick for the last five seconds; higher on the final second. */
export function playTick(secondsLeft: number) {
  engine.sfx((t) => {
    const f = secondsLeft <= 1 ? 1400 : 1000;
    engine.tone(f, t, 0.05, { type: 'triangle', gain: 0.14, release: 0.05 });
    engine.noise(t, 0.03, { gain: 0.06, from: 2500 });
  });
}

/** Time's up: sliding "wah-wah". */
export function playTimeout() {
  engine.sfx((t) => {
    engine.tone(mtof(64), t, 0.25, { type: 'sawtooth', gain: 0.08, lowpass: 1200, glideTo: mtof(60) });
    engine.tone(mtof(60), t + 0.25, 0.45, { type: 'sawtooth', gain: 0.08, lowpass: 900, glideTo: mtof(55) });
  });
}

/** End-of-round fanfare; fuller with more stars. */
export function playFanfare(stars: number) {
  engine.sfx((t) => {
    const phrase = stars >= 3 ? [72, 76, 79, 84, 79, 84, 88] : stars >= 1 ? [72, 76, 79, 84] : [67, 64, 60];
    phrase.forEach((n, i) => engine.mallet(mtof(n), t + i * 0.11, 0.2, undefined, 0.6));
    if (stars >= 1) {
      const end = t + phrase.length * 0.11;
      [60, 64, 67].forEach((n) =>
        engine.tone(mtof(n), end, 1.2, { type: 'triangle', gain: 0.07, attack: 0.05, release: 1.2 }),
      );
    }
  });
}

/** Sparkly ding for each star as it pops in. */
export function playStar(i: number) {
  engine.sfx((t) => {
    engine.mallet(mtof(84 + i * 4), t, 0.16, undefined, 0.5);
    engine.noise(t, 0.2, { gain: 0.04, from: 8000, type: 'highpass' });
  });
}

/** Little arpeggio for a new best score. */
export function playNewBest() {
  engine.sfx((t) => {
    [84, 88, 91, 96].forEach((n, i) =>
      engine.tone(mtof(n), t + i * 0.06, 0.25, { type: 'triangle', gain: 0.08, release: 0.25 }),
    );
  });
}
