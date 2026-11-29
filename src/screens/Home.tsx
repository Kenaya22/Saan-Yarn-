import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CalendarDays, Check, ChevronRight, Flame, Lock, Map as MapIcon, Play, Share2, Zap } from 'lucide-react';
import type { Difficulty } from '../game/types';
import { playTap } from '../audio/sfx';
import { useGame } from '../store/useGame';
import { REGION_RUN_UNLOCK_GAMES, SPEED_UNLOCK_CORRECT, liveStreak, useProgress } from '../store/useProgress';
import { PROVINCES } from '../game/provinces';
import { DAILY_COUNT, msUntilTomorrow, todayKey } from '../game/daily';
import { ISLAND_GROUPS, regionsOf } from '../game/modes';
import { appUrl, dailyShareText, shareText } from '../game/share';
import { Logo } from '../components/Logo';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { ProgressRing } from '../components/ProgressRing';
import { Sheet } from '../components/Sheet';

function useNow(ms = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

function hms(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
}

function DifficultySwitch() {
  const difficulty = useProgress((s) => s.settings.difficulty);
  const setSetting = useProgress((s) => s.setSetting);
  const options: [Difficulty, string, string][] = [
    ['easy', 'Easy', 'Pick from 4'],
    ['hard', 'Hard', 'Type it in'],
  ];
  return (
    <div role="radiogroup" aria-label="Difficulty" className="grid grid-cols-2 gap-1 rounded-button bg-glass p-1">
      {options.map(([id, label, hint]) => {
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
  );
}

function DailyCard() {
  const now = useNow();
  const today = todayKey(now);
  const daily = useProgress((s) => s.daily);
  const difficulty = useProgress((s) => s.settings.difficulty);
  const start = useGame((s) => s.start);
  const [shared, setShared] = useState('');
  const done = daily.lastDate === today;
  const streak = liveStreak(daily, today);

  const share = async () => {
    const res = await shareText(
      dailyShareText({
        date: today,
        grid: daily.lastGrid,
        correct: daily.lastCorrect,
        total: daily.lastTotal || DAILY_COUNT,
        score: daily.lastScore,
        streak,
        url: appUrl(),
      }),
    );
    setShared(res === 'copied' ? 'Copied! Paste it anywhere.' : res === 'shared' ? 'Shared!' : 'Could not share.');
    setTimeout(() => setShared(''), 2500);
  };

  return (
    <GlassCard className="flex flex-col gap-3 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-button bg-accent text-ink">
            <CalendarDays size={22} />
          </span>
          <div>
            <p className="font-display text-xl font-semibold">Daily ’Yarn</p>
            <p className="text-sm text-muted">Same {DAILY_COUNT} provinces for everyone · one try</p>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-pill px-2.5 py-1 text-sm font-bold tabular ${
            streak > 0 ? 'bg-gold text-ink' : 'bg-glass-strong text-muted'
          }`}
          title="Daily streak"
          aria-label={`${streak}-day streak`}
        >
          <Flame size={16} fill={streak > 0 ? 'currentColor' : 'none'} /> {streak}
        </span>
      </div>

      {done ? (
        <>
          <div className="flex items-center justify-between gap-3 rounded-button bg-glass p-3">
            <div>
              <p className="flex items-center gap-1.5 font-semibold">
                <Check size={18} className="text-success" /> Done today
              </p>
              <p className="text-2xl leading-tight" aria-label="Your answers">
                {daily.lastGrid}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display text-xl font-extrabold tabular">{daily.lastScore.toLocaleString('en-US')}</p>
              <p className="text-xs text-muted tabular">
                {daily.lastCorrect}/{daily.lastTotal || DAILY_COUNT} correct
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Next in <span className="font-semibold text-text tabular">{hms(msUntilTomorrow(now))}</span>
            </p>
            <button
              type="button"
              onClick={share}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-pill bg-glass-strong px-4 text-sm font-semibold"
            >
              <Share2 size={16} /> Share
            </button>
          </div>
          {shared && (
            <p className="text-sm text-primary" role="status">
              {shared}
            </p>
          )}
        </>
      ) : (
        <PrimaryButton className="w-full" onClick={() => start({ mode: 'daily', difficulty })}>
          <Play size={20} fill="currentColor" /> Play today’s {DAILY_COUNT}
        </PrimaryButton>
      )}
    </GlassCard>
  );
}

function ModeCard({
  icon: Icon,
  name,
  blurb,
  best,
  locked,
  progress,
  onPlay,
}: {
  icon: typeof Zap;
  name: string;
  blurb: string;
  best?: number;
  locked?: string;
  progress?: [number, number];
  onPlay: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!!locked}
      onClick={() => {
        playTap();
        onPlay();
      }}
      className="glass flex w-full cursor-pointer items-center gap-3 p-4 text-left transition-colors hover:bg-glass-strong disabled:cursor-default disabled:hover:bg-glass"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-button bg-glass-strong">
        <Icon size={22} className={locked ? 'text-muted' : 'text-primary'} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{name}</span>
        <span className="block text-sm text-muted">{locked ?? blurb}</span>
        {locked && progress && (
          <span className="mt-1.5 block h-1.5 overflow-hidden rounded-pill bg-glass-strong" aria-hidden>
            <span
              className="block h-full rounded-pill bg-primary"
              style={{ width: `${Math.min(100, (progress[0] / progress[1]) * 100)}%` }}
            />
          </span>
        )}
      </span>
      {locked ? (
        <Lock size={18} className="shrink-0 text-muted" aria-label="Locked" />
      ) : (
        <span className="flex shrink-0 items-center gap-1">
          {best ? (
            <span className="font-display font-extrabold text-gold tabular">{best.toLocaleString('en-US')}</span>
          ) : null}
          <ChevronRight size={20} className="text-muted" />
        </span>
      )}
    </button>
  );
}

function RegionPicker({ onClose }: { onClose: () => void }) {
  const start = useGame((s) => s.start);
  const difficulty = useProgress((s) => s.settings.difficulty);
  const cleared = useProgress((s) => s.regionsCleared);
  const go = (region: string) => {
    onClose();
    start({ mode: 'region', region, difficulty });
  };
  const islandCount = (i: string) => PROVINCES.filter((p) => p.island === i).length;
  return (
    <Sheet onClose={onClose} title="Region Run">
      <p className="text-sm text-muted">Clear every province in one region. Get them all right to mark it cleared.</p>
      <h3 className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Island groups</h3>
      <div className="grid grid-cols-3 gap-2">
        {ISLAND_GROUPS.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            className="flex min-h-16 cursor-pointer flex-col items-center justify-center rounded-button bg-glass p-2 hover:bg-glass-strong"
          >
            <span className="font-semibold">{i}</span>
            <span className="text-xs text-muted">{islandCount(i)} provinces</span>
            {cleared.includes(i) && <Check size={14} className="text-success" aria-label="Cleared" />}
          </button>
        ))}
      </div>
      <h3 className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Regions</h3>
      <ul className="flex flex-col gap-1.5">
        {regionsOf(PROVINCES).map((r) => (
          <li key={r.region}>
            <button
              type="button"
              onClick={() => go(r.region)}
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-button bg-glass px-3 py-1.5 text-left hover:bg-glass-strong"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-tight">{r.region}</span>
                <span className="block text-xs text-muted">
                  {r.island} · {r.count} provinces
                </span>
              </span>
              {cleared.includes(r.region) ? (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-success">
                  <Check size={16} /> Cleared
                </span>
              ) : (
                <ChevronRight size={18} className="text-muted" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}

export function Home() {
  const start = useGame((s) => s.start);
  const { lit, best, played, totals, settings } = useProgress();
  const [regionsOpen, setRegionsOpen] = useState(false);
  const difficulty = settings.difficulty;
  const classicGames = played.classic ?? 0;
  const regionLocked = classicGames < REGION_RUN_UNLOCK_GAMES;
  const speedLocked = totals.correct < SPEED_UNLOCK_CORRECT;
  const classicBest = best[`classic:${difficulty}`] ?? 0;
  const gamesLeft = REGION_RUN_UNLOCK_GAMES - classicGames;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-col items-start gap-2 pt-2">
        <Logo size="lg" />
        <p className="text-muted">“Where’s that?” Read the clues, name the province, beat the clock.</p>
      </header>

      <DailyCard />

      <section className="flex flex-col gap-2.5" aria-label="Game modes">
        <DifficultySwitch />
        <GlassCard className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-semibold">Classic</p>
              <p className="text-sm text-muted">10 of 82 provinces · 3 clues · 20 s per clue</p>
            </div>
            {classicBest > 0 && (
              <div className="text-right">
                <p className="text-xs text-muted">Best</p>
                <p className="font-display text-lg font-extrabold text-gold tabular">
                  {classicBest.toLocaleString('en-US')}
                </p>
              </div>
            )}
          </div>
          <PrimaryButton className="h-16 w-full text-xl" onClick={() => start({ mode: 'classic', difficulty })}>
            <Play size={24} fill="currentColor" /> {classicGames ? 'Play again' : 'Play'}
          </PrimaryButton>
        </GlassCard>

        <ModeCard
          icon={MapIcon}
          name="Region Run"
          blurb="Pick a region and clear every province in it"
          best={best[`region:${difficulty}`]}
          locked={
            regionLocked ? `Play ${gamesLeft} more Classic ${gamesLeft === 1 ? 'game' : 'games'} to unlock` : undefined
          }
          progress={[classicGames, REGION_RUN_UNLOCK_GAMES]}
          onPlay={() => setRegionsOpen(true)}
        />
        <ModeCard
          icon={Zap}
          name="Speed ’Yarn"
          blurb="60 seconds · one clue each · as many as you can"
          best={best.speed}
          locked={
            speedLocked ? `Get ${SPEED_UNLOCK_CORRECT - totals.correct} more correct answers to unlock` : undefined
          }
          progress={[totals.correct, SPEED_UNLOCK_CORRECT]}
          onPlay={() => start({ mode: 'speed', difficulty })}
        />
      </section>

      <GlassCard className="flex items-center gap-4 p-4">
        <ProgressRing value={lit.length} total={PROVINCES.length} />
        <div>
          <p className="font-semibold">
            <span className="tabular">{lit.length}</span> of {PROVINCES.length} provinces found
          </p>
          <p className="text-sm text-muted">Each correct answer lights a tile on your map.</p>
        </div>
      </GlassCard>

      <AnimatePresence>{regionsOpen && <RegionPicker onClose={() => setRegionsOpen(false)} />}</AnimatePresence>
    </div>
  );
}
