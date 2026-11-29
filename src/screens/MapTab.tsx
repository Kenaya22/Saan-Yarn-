import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { useProgress } from '../store/useProgress';
import { PROVINCES } from '../game/provinces';
import { ISLAND_GROUPS } from '../game/modes';
import type { Province } from '../game/types';
import { GlassCard } from '../components/GlassCard';
import { HexMap } from '../components/HexMap';
import { HexTile } from '../components/HexTile';
import { ProgressRing } from '../components/ProgressRing';

export function MapTab() {
  const litIds = useProgress((s) => s.lit);
  const perProvince = useProgress((s) => s.perProvince);
  const lit = new Set(litIds);
  const [selected, setSelected] = useState<Province | null>(null);
  const [focus, setFocus] = useState<string | null>(null);
  const on = selected ? lit.has(selected.id) : false;
  const stat = selected ? perProvince[selected.id] : undefined;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-6">
      <header className="flex items-center gap-4">
        <ProgressRing value={lit.size} total={PROVINCES.length} size={72} />
        <div>
          <h1 className="font-display text-2xl font-extrabold">Your map</h1>
          <p className="text-sm text-muted">
            <span className="font-semibold text-text tabular">{lit.size}</span> of {PROVINCES.length} provinces lit. Tap
            a tile.
          </p>
        </div>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {[null, ...ISLAND_GROUPS].map((f) => {
          const active = focus === f;
          const pool = f ? PROVINCES.filter((p) => p.island === f) : PROVINCES;
          const n = pool.filter((p) => lit.has(p.id)).length;
          return (
            <button
              key={f ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setFocus(f)}
              className={`h-10 cursor-pointer rounded-pill px-3.5 text-sm font-semibold transition-colors ${
                active ? 'bg-primary text-ink' : 'bg-glass-strong text-muted hover:text-text'
              }`}
            >
              {f ?? 'All'}{' '}
              <span className="tabular opacity-80">
                {n}/{pool.length}
              </span>
            </button>
          );
        })}
      </div>

      <GlassCard className="p-3">
        <HexMap
          provinces={PROVINCES}
          lit={lit}
          selected={selected?.id ?? null}
          focus={focus}
          onSelect={(p) => setSelected((cur) => (cur?.id === p.id ? null : p))}
        />
      </GlassCard>

      <AnimatePresence mode="wait">
        {selected && (
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            aria-live="polite"
          >
            <GlassCard className="flex flex-col gap-2 p-4">
              <div className="flex items-center gap-3">
                {on ? <HexTile lit size={44} /> : <HelpCircle size={40} className="text-muted" aria-hidden />}
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold">{on ? selected.name : 'Not found yet'}</p>
                  <p className="text-sm text-muted">
                    {selected.region} · {selected.island}
                  </p>
                </div>
                {stat && (
                  <p className="ml-auto shrink-0 text-right text-xs text-muted tabular">
                    {stat.correct}/{stat.seen}
                    <br />
                    correct
                  </p>
                )}
              </div>
              {on ? (
                <>
                  <p className="leading-relaxed">{selected.fact}</p>
                  <ul className="flex flex-col gap-1 border-t border-glass-border pt-2 text-sm text-muted">
                    {selected.clues.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-muted">Guess this province correctly in any mode to light it up.</p>
              )}
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
