import { engine } from './engine';
import { setTrack } from './music';
import { playCorrect, playReveal, playTick, playTimeout, playWrong } from './sfx';
import { useGame } from '../store/useGame';
import { useProgress } from '../store/useProgress';
import { secondsLeft } from '../game/scoring';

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

    if (s.phase === 'feedback' && prev.phase === 'playing' && s.feedback) {
      if (s.feedback.correct) playCorrect(s.streak);
      else if (s.feedback.timedOut) playTimeout();
      else playWrong();
      return;
    }
    if (s.phase !== 'playing' || prev.phase !== 'playing' || s.index !== prev.index) {
      lastTickSecond = -1;
      return;
    }

    if (s.wrongPick && s.wrongPick !== prev.wrongPick) playWrong();
    else if (s.clueIndex > prev.clueIndex) {
      // A new clue from Reveal or the timer running out.
      if (prev.elapsedMs > 19_000) playTimeout();
      else playReveal();
    }

    const left = secondsLeft(s.elapsedMs);
    if (left <= 5 && left >= 1 && left !== lastTickSecond && !s.paused) {
      lastTickSecond = left;
      playTick(left);
    }
  });
}
