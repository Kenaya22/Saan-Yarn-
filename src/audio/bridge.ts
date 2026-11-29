import { engine } from './engine';
import { setTrack } from './music';
import { playCorrect, playReveal, playTick, playTimeout, playWrong } from './sfx';
import { useGame } from '../store/useGame';
import { useProgress } from '../store/useProgress';
import { CLUE_MS } from '../game/scoring';
import { SPEED_MS } from '../game/modes';

let started = false;
let resultsTimer: ReturnType<typeof setTimeout> | null = null;

function musicFor(phase: string) {
  if (resultsTimer) clearTimeout(resultsTimer);
  if (phase === 'playing' || phase === 'feedback') setTrack('game');
  else if (phase === 'results') {
    // Let the fanfare ring out, then bring the calm track back.
    setTrack('none');
    resultsTimer = setTimeout(() => setTrack('menu'), 3200);
  } else setTrack('menu');
}

/** Wires game events to sounds. Call once at startup. */
export function initAudio() {
  if (started || typeof window === 'undefined') return;
  started = true;

  const applySettings = () => {
    const { sound, music } = useProgress.getState().settings;
    engine.sfxOn = sound;
    engine.setMusicOn(music);
  };
  applySettings();
  useProgress.subscribe(applySettings);

  // Browsers only allow audio after a user gesture.
  const unlock = () => {
    if (engine.unlock()) {
      applySettings();
      musicFor(useGame.getState().phase);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    }
  };
  window.addEventListener('pointerdown', unlock);
  window.addEventListener('keydown', unlock);

  // Go quiet in the background.
  document.addEventListener('visibilitychange', () => {
    const ctx = engine.context;
    if (!ctx) return;
    if (document.hidden) void ctx.suspend();
    else void ctx.resume();
  });

  let lastTickSecond = -1;
  useGame.subscribe((s, prev) => {
    if (s.phase !== prev.phase) musicFor(s.phase);
    if (s.paused !== prev.paused) engine.setDucked(s.paused);

    // Speed mode answers flash instead of opening the feedback sheet.
    if (s.flash && s.flash !== prev.flash) {
      if (s.flash.correct) playCorrect(s.streak);
      else playWrong();
      return;
    }

    if (s.phase === 'feedback' && prev.phase === 'playing' && s.feedback) {
      if (s.feedback.correct) playCorrect(s.streak);
      else if (s.feedback.timedOut) playTimeout();
      else playWrong();
      return;
    }
    if (s.phase !== 'playing' || prev.phase !== 'playing' || (s.index !== prev.index && s.mode !== 'speed')) {
      lastTickSecond = -1;
      return;
    }

    if (s.wrongPick && s.wrongPick !== prev.wrongPick) playWrong();
    else if (s.clueIndex > prev.clueIndex) {
      // A new clue from Reveal or the timer running out.
      if (prev.elapsedMs > 19_000) playTimeout();
      else playReveal();
    }

    const total = s.mode === 'speed' ? SPEED_MS : CLUE_MS;
    const left = Math.max(0, Math.ceil((total - s.elapsedMs) / 1000));
    if (left <= 5 && left >= 1 && left !== lastTickSecond && !s.paused) {
      lastTickSecond = left;
      playTick(left);
    }
  });
}
