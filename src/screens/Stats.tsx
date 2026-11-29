import { useProgress } from '../store/useProgress';
import { PROVINCES } from '../game/provinces';
import { regionsOf } from '../game/modes';
import { GlassCard } from '../components/GlassCard';

const fmt = (n?: number) => (n ?? 0).toLocaleString('en-US');

/** Horizontal SVG bars: accuracy per region (only regions you've seen). */
function RegionAccuracy({ rows }: { rows: { label: string; pct: number; seen: number }[] }) {
  const barH = 22;
  const gap = 8;
  const labelW = 132;
  const width = 320;
  const h = rows.length * (barH + gap);
  return (
    <svg viewBox={`0 0 ${width} ${h}`} className="h-auto w-full" role="img" aria-label="Accuracy by region">
      {rows.map((r, i) => {
        const y = i * (barH + gap);
        const w = ((width - labelW - 40) * r.pct) / 100;
        return (
          <g key={r.label}>
            <title>{`${r.label}: ${r.pct}% of ${r.seen}`}</title>
            <text x={0} y={y + barH / 2 + 4} className="fill-text text-[10px]">
              {r.label.length > 22 ? `${r.label.slice(0, 21)}…` : r.label}
            </text>
            <rect x={labelW} y={y} width={width - labelW - 40} height={barH} rx={6} fill="var(--glass-strong)" />
            <rect
              x={labelW}
              y={y}
              width={Math.max(w, 4)}
              height={barH}
              rx={6}
              fill={r.pct >= 80 ? 'var(--success)' : r.pct >= 50 ? 'var(--primary)' : 'var(--accent)'}
            />
            <text
              x={width}
              y={y + barH / 2 + 4}
              textAnchor="end"
              className="fill-text text-[10px] font-semibold tabular"
            >
              {r.pct}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Stats() {
  const { best, played, totals, lit, perProvince, daily, regionsCleared } = useProgress();
  const accuracy = totals.answered ? Math.round((totals.correct / totals.answered) * 100) : 0;
  const gamesPlayed = Object.values(played).reduce((a, b) => a + (b ?? 0), 0);

  const records: [string, string, boolean?][] = [
    ['Classic · Easy', fmt(best['classic:easy']), true],
    ['Classic · Hard', fmt(best['classic:hard']), true],
    ['Speed ’Yarn', fmt(best.speed), true],
    ['Best daily streak', `${daily.bestStreak} ${daily.bestStreak === 1 ? 'day' : 'days'}`, true],
    ['Games played', fmt(gamesPlayed)],
    ['Accuracy', `${accuracy}%`],
    ['Best combo', fmt(totals.bestCombo)],
    ['Provinces found', `${lit.length}/${PROVINCES.length}`],
    ['Regions cleared', `${regionsCleared.length}`],
  ];

  const regionRows = [...regionsOf(PROVINCES), { region: 'Sulu (no region since 2024)', island: 'Mindanao', count: 1 }]
    .map(({ region }) => {
      let seen = 0;
      let correct = 0;
      for (const p of PROVINCES.filter((x) => x.region === region)) {
        seen += perProvince[p.id]?.seen ?? 0;
        correct += perProvince[p.id]?.correct ?? 0;
      }
      return {
        label: region.replace(' (no region since 2024)', ''),
        seen,
        pct: seen ? Math.round((correct / seen) * 100) : 0,
      };
    })
    .filter((r) => r.seen > 0);

  const hardest = PROVINCES.map((p) => ({ p, s: perProvince[p.id] }))
    .filter(({ s }) => s && s.seen > 0 && s.correct < s.seen)
    .sort((a, b) => a.s.correct / a.s.seen - b.s.correct / b.s.seen || b.s.seen - a.s.seen)
    .slice(0, 5);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <h1 className="font-display text-2xl font-extrabold">Stats</h1>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {records.map(([label, value, gold], i) => (
          <GlassCard key={label} className={`p-4 ${i === records.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <p className={`font-display font-extrabold tabular ${gold ? 'text-2xl text-gold' : 'text-2xl'}`}>{value}</p>
            <p className="text-sm text-muted">{label}</p>
          </GlassCard>
        ))}
      </div>

      <GlassCard className="flex flex-col gap-3 p-4">
        <h2 className="font-semibold">Accuracy by region</h2>
        {regionRows.length ? (
          <RegionAccuracy rows={regionRows} />
        ) : (
          <p className="text-sm text-muted">Play a round to see how well you know each region.</p>
        )}
      </GlassCard>

      <GlassCard className="flex flex-col gap-2 p-4">
        <h2 className="font-semibold">Hardest provinces for you</h2>
        {hardest.length ? (
          <ol className="flex flex-col gap-1.5">
            {hardest.map(({ p, s }, i) => (
              <li key={p.id} className="flex items-center gap-3 text-sm">
                <span className="w-5 text-muted tabular">{i + 1}.</span>
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{p.name}</span> <span className="text-muted">· {p.region}</span>
                </span>
                <span className="shrink-0 text-muted tabular">
                  {s.correct}/{s.seen}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted">No misses yet. Galing!</p>
        )}
      </GlassCard>
    </div>
  );
}
