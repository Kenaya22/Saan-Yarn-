import { CalendarDays, Lock, Play, Timer, Map as MapIcon, Zap } from 'lucide-react';
import type { Difficulty } from '../game/types';
import { playTap } from '../audio/sfx';
import { useGame } from '../store/useGame';
import { useProgress } from '../store/useProgress';
import { PROVINCES } from '../game/provinces';
import { Logo } from '../components/Logo';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressRing } from '../components/ProgressRing';

const LOCKED = [
  { name: 'Daily ’Yarn', icon: CalendarDays, how: 'Same 5 provinces for everyone, once a day' },
  { name: 'Region Run', icon: MapIcon, how: 'Unlocks after 3 Classic games' },
  { name: 'Speed ’Yarn', icon: Zap, how: 'Unlocks after 10 correct answers' },
];

export function Home() {
  const start = useGame((s) => s.start);
  const { lit, best, played, settings, setSetting } = useProgress();
  const difficulty = settings.difficulty;
  const bestScore = best[`classic:${difficulty}`] ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-col items-start gap-2 pt-2">
        <Logo size="lg" />
        <p className="text-muted">“Where’s that?” Read the clues, name the province, beat the clock.</p>
      </header>

      <GlassCard className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-display text-xl font-semibold">Classic</p>
            <p className="text-sm text-muted">10 of 82 provinces · 3 clues · 20 s per clue</p>
          </div>
          {bestScore > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted">Best</p>
              <p className="font-display text-lg font-extrabold tabular text-gold">
                {bestScore.toLocaleString('en-US')}
              </p>
            </div>
          )}
        </div>
        <div role="radiogroup" aria-label="Difficulty" className="grid grid-cols-2 gap-1 rounded-button bg-glass p-1">
          {(
            [
              ['easy', 'Easy', 'Pick from 4'],
              ['hard', 'Hard', 'Type it in'],
            ] as [Difficulty, string, string][]
          ).map(([id, label, hint]) => {
            const on = difficulty === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  playTap();
                  setSetting('difficulty', id);
                }}
                className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl px-2 py-1.5 transition-colors ${
                  on ? 'bg-glass-strong text-text shadow-[var(--shadow-card)]' : 'text-muted hover:text-text'
                }`}
              >
                <span className="font-semibold">{label}</span>
                <span className="text-xs text-muted">{hint}</span>
              </button>
            );
          })}
        </div>
        <PrimaryButton className="h-16 w-full text-xl" onClick={() => start(difficulty)}>
          <Play size={24} fill="currentColor" /> {played.classic ? 'Play again' : 'Play'}
        </PrimaryButton>
      </GlassCard>

      <GlassCard className="flex items-center gap-4 p-4">
        <ProgressRing value={lit.length} total={PROVINCES.length} />
        <div>
          <p className="font-semibold">
            <span className="tabular">{lit.length}</span> of {PROVINCES.length} provinces found
          </p>
          <p className="text-sm text-muted">Each correct answer lights a tile on your map.</p>
        </div>
      </GlassCard>

      <section className="flex flex-col gap-2.5">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted">
          <Timer size={16} /> More modes, coming soon
        </h2>
        {LOCKED.map(({ name, icon: Icon, how }) => (
          <GlassCard key={name} className="flex items-center gap-3 p-4 opacity-75" aria-disabled="true">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-button bg-glass-strong">
              <Icon size={22} className="text-muted" />
            </span>
            <div className="min-w-0">
              <p className="font-semibold">{name}</p>
              <p className="text-sm text-muted">{how}</p>
            </div>
            <Lock size={18} className="ml-auto shrink-0 text-muted" aria-label="Locked" />
          </GlassCard>
        ))}
      </section>
    </div>
  );
}
