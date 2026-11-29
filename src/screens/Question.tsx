import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Eye, Pause, Play, X } from 'lucide-react';
import { useGame } from '../store/useGame';
import { useProgress } from '../store/useProgress';
import { PROVINCE_BY_ID } from '../game/provinces';
import { CLUE_MS, comboMultiplier, revealCost } from '../game/scoring';
import { MODES, SPEED_CLUE, SPEED_MS } from '../game/modes';
import { TimerRing } from '../components/TimerRing';
import { ChoiceButton, type ChoiceState } from '../components/ChoiceButton';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { HexTile } from '../components/HexTile';
import { Confetti } from '../components/Confetti';
import { AnswerInput } from '../components/AnswerInput';

function vibrate(pattern: number | number[]) {
  if (useProgress.getState().settings.haptics) navigator.vibrate?.(pattern);
}

function formatMult(m: number) {
  return `×${m % 1 === 0 ? m.toFixed(1) : String(m)}`;
}

export function Question() {
  const g = useGame();
  const q = g.questions[g.index];
  const nextRef = useRef<HTMLButtonElement>(null);

  // Game clock: feed real frame time into the store.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (t: number) => {
      useGame.getState().tick(t - last);
      last = t;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Pause automatically when the app goes to the background.
  useEffect(() => {
    const onHide = () => document.hidden && useGame.getState().setPaused(true);
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  // Haptics: buzz on a wrong pick or a miss.
  useEffect(() => {
    if (g.wrongPick) vibrate(120);
  }, [g.wrongPick]);
  useEffect(() => {
    if (g.feedback && !g.feedback.correct) vibrate([80, 60, 80]);
    if (g.feedback) nextRef.current?.focus();
  }, [g.feedback]);

  // Keyboard: 1–4 pick, R reveal, Enter next, Esc pause.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useGame.getState();
      if (e.key === 'Escape') return s.setPaused(!s.paused);
      // Don't steal keys while typing an answer (Hard mode).
      if (e.target instanceof HTMLInputElement) return;
      if (s.phase === 'playing' && !s.paused) {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) s.pick(s.questions[s.index].choices[n - 1]);
        else if (e.key.toLowerCase() === 'r') s.reveal();
      } else if (s.phase === 'feedback' && e.key === 'Enter' && document.activeElement === document.body) {
        s.next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!q) return null;
  const done = g.phase === 'feedback';
  const answerId = q.province.id;

  const stateFor = (id: string): ChoiceState => {
    if (g.ruledOut.includes(id)) return 'ruledOut';
    if (done && id === answerId) return g.feedback?.correct ? 'correct' : 'answer';
    if (done) return 'dimmed';
    return 'idle';
  };

  const nextMult = comboMultiplier(g.streak + 1);
  const speed = g.mode === 'speed';
  const firstClue = speed ? SPEED_CLUE : 0;
  const speedCorrect = g.results.filter((r) => r.correct).length;
  const modeLabel = g.mode === 'region' ? (g.region ?? 'Region Run') : MODES[g.mode].name;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-4 px-4 pb-6 pt-4">
      {/* Top bar */}
      <header className="flex items-center gap-3">
        <div className="min-w-0 text-sm text-muted">
          <p className="truncate text-xs font-semibold uppercase tracking-wider text-primary">{modeLabel}</p>
          {speed ? (
            <p>
              Correct <span className="font-semibold text-text tabular">{speedCorrect}</span>
            </p>
          ) : (
            <p>
              Question{' '}
              <span className="font-semibold text-text tabular">
                {g.index + 1}/{g.questions.length}
              </span>
            </p>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          {g.streak > 0 && (
            <motion.span
              key={g.streak}
              initial={{ scale: 0.6 }}
              animate={{ scale: 1 }}
              className="rounded-pill bg-gold px-2.5 py-1 text-sm font-bold text-ink tabular"
              title="Combo multiplier for your next correct answer"
            >
              {formatMult(nextMult)}
            </motion.span>
          )}
          <span className="font-display text-xl font-extrabold tabular" aria-label={`Score ${g.score}`}>
            {g.score.toLocaleString('en-US')}
          </span>
          <button
            type="button"
            onClick={() => g.setPaused(true)}
            disabled={done}
            className="glass grid h-11 w-11 place-items-center cursor-pointer disabled:opacity-40"
            aria-label="Pause"
          >
            <Pause size={20} />
          </button>
        </div>
      </header>

      {/* Prompt + timer */}
      <div className="flex items-center gap-4">
        <TimerRing elapsedMs={done ? 0 : g.elapsedMs} totalMs={speed ? SPEED_MS : CLUE_MS} />
        <div>
          <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            Saan <span className="text-accent">’</span>yarn
            <span className="text-accent">?</span>
          </p>
          <p className="text-sm text-muted">
            Where’s that? · {speed ? 'One clue' : `Clue ${g.clueIndex + 1} of 3`} ·{' '}
            {g.difficulty === 'hard' ? 'Hard' : 'Easy'}
          </p>
        </div>
      </div>

      {/* Clue stack */}
      <ol className="relative flex flex-col gap-2.5" aria-live="polite">
        <AnimatePresence initial={false}>
          {q.province.clues.slice(firstClue, g.clueIndex + 1).map((clue, j) => {
            const i = j + firstClue;
            return (
              <motion.li
                key={`${g.index}-${i}`}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: i === g.clueIndex ? 1 : 0.7, y: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              >
                <GlassCard className="flex gap-3 px-4 py-3.5">
                  <span className="mt-0.5 text-xs font-bold uppercase tracking-wider text-primary">{i + 1}</span>
                  <span className="font-display text-lg font-semibold leading-snug sm:text-xl">{clue}</span>
                </GlassCard>
              </motion.li>
            );
          })}
        </AnimatePresence>
        {/* Speed mode: quick right/wrong flash instead of a feedback sheet */}
        <AnimatePresence>
          {speed && g.flash && (
            <motion.li
              key={g.flash.n}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className={`pointer-events-none absolute -top-2 right-0 inline-flex items-center gap-1 rounded-pill px-3 py-1 text-sm font-bold text-ink ${
                g.flash.correct ? 'bg-success' : 'bg-danger'
              }`}
              aria-hidden
            >
              {g.flash.correct ? <Check size={16} /> : <X size={16} />}
              {g.flash.correct ? 'Tama!' : g.flash.answer}
            </motion.li>
          )}
        </AnimatePresence>
      </ol>

      {/* Answers */}
      {g.difficulty === 'hard' ? (
        <div className="mt-auto">
          <AnswerInput
            questionKey={`${g.index}`}
            ruledOut={g.ruledOut}
            wrongCount={g.wrongPick?.n ?? 0}
            disabled={done || g.paused}
            onGuess={g.pick}
          />
        </div>
      ) : (
        <div className="mt-auto grid grid-cols-2 gap-2.5">
          {q.choices.map((id, i) => (
            <ChoiceButton
              key={`${g.index}-${id}`}
              label={PROVINCE_BY_ID[id].name}
              hotkey={i + 1}
              state={stateFor(id)}
              shakeKey={g.wrongPick?.id === id ? g.wrongPick.n : 0}
              onPick={() => g.pick(id)}
            />
          ))}
        </div>
      )}

      {!done && !speed && (
        <button
          type="button"
          onClick={g.reveal}
          disabled={g.clueIndex >= 2}
          className="glass mx-auto inline-flex h-12 items-center gap-2 rounded-pill px-5 text-sm font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-default"
        >
          <Eye size={18} />
          {g.clueIndex >= 2 ? (
            'Last clue'
          ) : (
            <>
              Reveal clue <span className="text-accent tabular">−{revealCost(g.clueIndex)}</span>
            </>
          )}
        </button>
      )}

      {/* Feedback sheet */}
      <AnimatePresence>
        {done && g.feedback && (
          <>
            {g.feedback.correct && <Confetti key={`c${g.index}`} />}
            <motion.section
              key={`f${g.index}`}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 30 }}
              className="fixed inset-x-4 bottom-4 z-20 mx-auto flex max-w-[34rem] flex-col gap-3 rounded-card border border-glass-border bg-bg-2 p-4 shadow-[var(--shadow-card)]"
              aria-live="assertive"
            >
              <div className="flex items-center gap-3">
                <HexTile lit={g.feedback.correct} pop={g.feedback.correct} size={52} />
                <div className="min-w-0">
                  <p
                    className={`font-display text-lg font-extrabold ${g.feedback.correct ? 'text-success' : 'text-danger'}`}
                  >
                    {g.feedback.correct ? 'Tama!' : g.feedback.timedOut ? 'Time’s up!' : 'Not quite!'}
                  </p>
                  <p className="text-sm text-muted">
                    {g.feedback.correct ? 'It’s ' : 'It was '}
                    <span className="font-semibold text-text">{q.province.name}</span> · {q.province.region}
                  </p>
                </div>
                {g.feedback.correct && (
                  <div className="ml-auto text-right">
                    <p className="font-display text-xl font-extrabold text-gold tabular">+{g.feedback.points}</p>
                    {g.feedback.multiplier > 1 && (
                      <p className="text-xs text-muted tabular">{formatMult(g.feedback.multiplier)} combo</p>
                    )}
                  </div>
                )}
              </div>
              <p className="text-[15px] leading-relaxed">{q.province.fact}</p>
              <PrimaryButton ref={nextRef} onClick={g.next} className="w-full">
                {g.index + 1 < g.questions.length ? 'Next' : 'See results'} <ArrowRight size={20} />
              </PrimaryButton>
            </motion.section>
          </>
        )}
      </AnimatePresence>

      {/* Pause overlay */}
      <AnimatePresence>
        {g.paused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 grid place-items-center bg-scrim px-4 backdrop-blur-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Paused"
          >
            <GlassCard className="flex w-full max-w-xs flex-col gap-3 p-5 text-center">
              <p className="font-display text-2xl font-extrabold">Paused</p>
              <p className="text-sm text-muted">The clock is stopped and the clue is hidden.</p>
              <PrimaryButton autoFocus onClick={() => g.setPaused(false)}>
                <Play size={20} /> Resume
              </PrimaryButton>
              <PrimaryButton variant="ghost" onClick={g.quit}>
                <X size={20} /> {g.mode === 'daily' ? 'End daily (uses today’s try)' : 'Quit round'}
              </PrimaryButton>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
