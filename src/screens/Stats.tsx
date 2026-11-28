import { useProgress } from '../store/useProgress';
import { GlassCard } from '../components/GlassCard';

export function Stats() {
  const { best, played, totals, lit } = useProgress();
  const accuracy = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;
  const fmt = (n?: number) => (n ?? 0).toLocaleString('en-US');
  const rows: [string, string][] = [
    ['Best Classic · Easy', fmt(best['classic:easy'])],
    ['Best Classic · Hard', fmt(best['classic:hard'])],
    ['Games played', String(played.classic)],
    ['Accuracy', `${accuracy}%`],
    ['Best combo', String(totals.bestCombo)],
    ['Provinces found', `${lit.length}/82`],
  ];
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <h1 className="font-display text-2xl font-extrabold">Stats</h1>
      <div className="grid grid-cols-2 gap-2.5">
        {rows.map(([label, value], i) => (
          <GlassCard key={label} className="p-4">
            <p className={`font-display font-extrabold tabular ${i < 2 ? 'text-3xl text-gold' : 'text-2xl'}`}>
              {value}
            </p>
            <p className="text-sm text-muted">{label}</p>
          </GlassCard>
        ))}
      </div>
      {played.classic === 0 && <p className="text-center text-sm text-muted">Play a round to start your records.</p>}
    </div>
  );
}
