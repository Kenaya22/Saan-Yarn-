import { engine, mtof } from './engine';

/**
 * Procedural background music: a small step sequencer that schedules
 * mallet, bass and shaker notes a little ahead of time.
 */

type Step = number | null;

interface Track {
  bpm: number;
  /** Chord tones per bar (MIDI), looped. */
  chords: number[][];
  /** Arpeggio pattern: indices into the chord, one per eighth note. */
  arp: number[];
  /** Bass hits per bar: step → semitone offset from the chord root (null = rest). */
  bass: Step[];
  /** Melody, one 8-step row per chord. */
  melody: Step[][];
  /** Shaker accents per step (0 = none). */
  shaker: number[];
  /** Low drum on these steps. */
  drum: number[];
  arpGain: number;
  melodyGain: number;
}

const TRACKS: Record<'menu' | 'game', Track> = {
  // "Pahinga" — easy island afternoon.
  menu: {
    bpm: 88,
    chords: [
      [60, 64, 67, 71],
      [57, 60, 64, 67],
      [53, 57, 60, 64],
      [55, 59, 62, 67],
    ],
    arp: [0, 2, 1, 3, 2, 1, 3, 2],
    bass: [0, null, null, 0, null, null, 7, null],
    melody: [
      [76, null, 79, null, 81, null, 79, null],
      [76, null, null, 72, 74, null, null, null],
      [72, null, 74, null, 76, null, 79, 76],
      [74, null, null, null, null, null, null, null],
    ],
    shaker: [0, 0.5, 0, 1, 0, 0.5, 0, 1],
    drum: [],
    arpGain: 0.05,
    melodyGain: 0.09,
  },
  // "Habulan" — a chase against the clock.
  game: {
    bpm: 116,
    chords: [
      [57, 60, 64, 69],
      [53, 57, 60, 65],
      [60, 64, 67, 72],
      [55, 59, 62, 67],
    ],
    arp: [0, 1, 2, 3, 2, 1, 2, 3],
    bass: [0, null, 0, 12, null, 0, 7, null],
    melody: [
      [81, null, 79, 81, null, 76, null, 74],
      [72, null, 74, null, 76, null, null, null],
      [79, null, 76, 79, null, 81, null, 84],
      [79, null, 74, null, 71, null, 74, null],
    ],
    shaker: [1, 0.4, 0.7, 0.4, 1, 0.4, 0.7, 0.4],
    drum: [0, 4],
    arpGain: 0.045,
    melodyGain: 0.075,
  },
};

export type TrackName = keyof typeof TRACKS | 'none';

let current: TrackName = 'none';
let timer: ReturnType<typeof setInterval> | null = null;
let step = 0;
let cycle = 0;
let nextTime = 0;

function scheduleStep(track: Track, at: number) {
  const bus = engine.musicOut;
  const bar = Math.floor(step / 8) % track.chords.length;
  const s = step % 8;
  const chord = track.chords[bar];
  const eighth = 30 / track.bpm;

  // Arpeggio (an octave up), soft.
  engine.mallet(mtof(chord[track.arp[s]] + 12), at, track.arpGain, bus, 0.35);

  // Bass: warm triangle, two octaves down from the chord root.
  const b = track.bass[s];
  if (b !== null) {
    engine.tone(
      mtof(chord[0] - 24 + b),
      at,
      eighth * 1.6,
      { type: 'triangle', gain: 0.16, release: eighth * 1.6, lowpass: 600 },
      bus,
    );
  }

  // Melody plays every other time through the loop, so it breathes.
  const m = track.melody[bar][s];
  if (m !== null && cycle % 2 === 0) engine.mallet(mtof(m), at, track.melodyGain, bus, 0.55);

  // Shaker and drum.
  const sh = track.shaker[s];
  if (sh) engine.noise(at, 0.05, { gain: 0.035 * sh, from: 7000, type: 'highpass' }, bus);
  if (track.drum.includes(s)) {
    engine.tone(110, at, 0.18, { gain: 0.22, release: 0.18, glideTo: 45 }, bus);
  }
}

function tick() {
  const ctx = engine.context;
  if (!ctx || current === 'none') return;
  const track = TRACKS[current];
  const eighth = 30 / track.bpm;
  if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ctx.currentTime + 0.15) {
    scheduleStep(track, nextTime);
    nextTime += eighth;
    step++;
    if (step % (8 * track.chords.length) === 0) cycle++;
  }
}

/** Switches the background track ('none' stops it). */
export function setTrack(name: TrackName) {
  if (name === current) return;
  current = name;
  step = 0;
  cycle = 0;
  nextTime = 0;
  if (name === 'none') {
    if (timer) clearInterval(timer);
    timer = null;
  } else if (!timer) {
    timer = setInterval(tick, 25);
  }
}

export function currentTrack() {
  return current;
}
