import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, House, MapPinCheck, RotateCcw, Share2, Trophy } from 'lucide-react';
import { playFanfare, playNewBest, playStar } from '../audio/sfx';
import { useGame } from '../store/useGame';
import { PROVINCE_BY_ID } from '../game/provinces';
import { MODES, starsForRound } from '../game/modes';
import { appUrl, dailyShareText, emojiGrid, formatDate, shareText } from '../game/share';
import { CountUp } from '../components/CountUp';
import { Stars } from '../components/Stars';
import { GlassCard } from '../components/GlassCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { HexTile } from '../components/HexTile';
import { Confetti } from '../components/Confetti';

const HEADLINES = ['Keep exploring!', 'Not bad, lakwatsero!', 'Galing!', 'Perfect! Ikaw na!'];

export function Results() {
  const { mode, region, date, score, results, bestCombo, bonus, summary, difficulty, start, quit } = useGame();
  const [shared, setShared] = useState('');
  const correct = results.filter((r) => r.correct).length;
  const stars = starsForRound(mode, correct, results.length);
  const accuracy = results.length ? Math.round((correct / results.length) * 100) : 0;
  const newlyLit = summary?.newlyLit ?? [];
  const title =
    mode === 'region'
      ? (region ?? 'Region Run')
      : mode === 'daily' && date
        ? `Daily · ${formatDate(date)}`
        : MODES[mode].name;

  useEffect(() => {
    playFanfare(stars);
    // Ding as each star pops in (matches the Stars animation delays).
    const timers = Array.from({ length: stars }, (_, i) => setTimeout(() => playStar(i), 1000 + i * 200));
    if (summary?.newBest) timers.push(setTimeout(playNewBest, 1800));
    return () => timers.forEach(clearTimeout);
  }, [stars, summary]);

  const share = async () => {
    const text =
      mode === 'daily' && date
        ? dailyShareText({
            date,
            grid: emojiGrid(results),
            correct,
            total: results.length,
            score,
            streak: summary?.streak ?? 0,
            url: appUrl(),
          })
        : `Saan ’Yarn? ${title}\n${correct}/${results.length} correct · ${score.toLocaleString('en-US')} pts\n${appUrl()}`;
    const res = await shareText(text);
    setShared(res === 'copied' ? 'Copied! Paste it anywhere.' : res === 'shared' ? 'Shared!' : 'Could not share.');
  };

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center gap-5 px-4 py-8 text-center">
      {stars === 3 && <Confetti pieces={40} />}
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-primary">
        {title} · {difficulty === 'hard' ? 'Hard' : 'Easy'}
      </p>
      <h1 className="font-display text-3xl font-extrabold">{HEADLINES[stars]}</h1>

      <Stars count={stars} size={48} animate />

      <div>
        <p className="font-display text-6xl font-extrabold leading-none">
          <CountUp value={score} />
        </p>
        <p className="mt-1 text-sm text-muted">points</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {summary?.newBest && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 }}
              className="inline-flex items-center gap-1.5 rounded-pill bg-gold px-3 py-1 text-sm font-bold text-ink"
            >
              <Trophy size={16} /> New best!
            </motion.p>
          )}
          {mode === 'daily' && (summary?.streak ?? 0) > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="inline-flex items-center gap-1.5 rounded-pill bg-accent px-3 py-1 text-sm font-bold text-ink"
            >
              <Flame size={16} fill="currentColor" /> {summary?.streak}-day streak
            </motion.p>
          )}
          {summary?.regionCleared && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 }}
              className="inline-flex items-center gap-1.5 rounded-pill bg-success px-3 py-1 text-sm font-bold text-ink"
            >
              <MapPinCheck size={16} /> Region cleared!
            </motion.p>
          )}
        </div>
      </div>

      {mode === 'daily' && <p className="text-3xl tracking-wide">{emojiGrid(results)}</p>}

      <div className="grid w-full grid-cols-3 gap-2.5">
        {[
          ['Correct', mode === 'speed' ? `${correct}` : `${correct}/${results.length}`],
          ['Accuracy', `${accuracy}%`],
          ['Best combo', `${bestCombo}`],
        ].map(([label, value]) => (
          <GlassCard key={label} className="px-2 py-3">
            <p className="font-display text-2xl font-extrabold tabular">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </GlassCard>
        ))}
      </div>
      {bonus > 0 && (
        <p className="text-sm font-semibold text-gold">Perfect round bonus +{bonus.toLocaleString('en-US')}</p>
      )}

      {results.length > 0 && (
        <GlassCard className="w-full p-4 text-left">
          <p className="mb-3 text-sm font-semibold">
            {newlyLit.length
              ? `${newlyLit.length} new ${newlyLit.length === 1 ? 'tile' : 'tiles'} lit on your map`
              : 'Your round'}
          </p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {results.map((r, i) => {
              const isNew = newlyLit.includes(r.provinceId);
              return (
                <motion.li
                  key={`${r.provinceId}-${i}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + Math.min(i, 15) * 0.05 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <HexTile lit={r.correct} size={22} pop={isNew} />
                  <span className={r.correct ? '' : 'text-muted'}>{PROVINCE_BY_ID[r.provinceId].name}</span>
                  {isNew && <span className="rounded-pill bg-primary px-1.5 text-[11px] font-bold text-ink">NEW</span>}
                  <span className="ml-auto tabular text-muted">{r.correct ? `+${r.points}` : '—'}</span>
                </motion.li>
              );
            })}
          </ul>
        </GlassCard>
      )}

      <div className="flex w-full flex-col gap-2.5 sm:flex-row">
        {mode === 'daily' ? (
          <PrimaryButton className="w-full sm:flex-1" autoFocus onClick={share}>
            <Share2 size={20} /> Share result
          </PrimaryButton>
        ) : (
          <PrimaryButton
            className="w-full sm:flex-1"
            autoFocus
            onClick={() => start({ mode, difficulty, region: region ?? undefined })}
          >
            <RotateCcw size={20} /> Play again
          </PrimaryButton>
        )}
        {mode !== 'daily' && (
          <PrimaryButton variant="ghost" className="w-full sm:flex-1" onClick={share}>
            <Share2 size={20} /> Share
          </PrimaryButton>
        )}
        <PrimaryButton variant="ghost" className="w-full sm:flex-1" onClick={quit}>
          <House size={20} /> Home
        </PrimaryButton>
      </div>
      {shared && (
        <p className="text-sm text-primary" role="status">
          {shared}
        </p>
      )}
    </div>
  );
}
