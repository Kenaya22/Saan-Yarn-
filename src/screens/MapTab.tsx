import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useProgress } from '../store/useProgress';
import { PROVINCES } from '../game/provinces';
import type { Island, Province } from '../game/types';
import { GlassCard } from '../components/GlassCard';
import { HexTile } from '../components/HexTile';
import { ProgressRing } from '../components/ProgressRing';

const ISLANDS: Island[] = ['Luzon', 'Visayas', 'Mindanao'];

export function MapTab() {
  const lit = new Set(useProgress((s) => s.lit));
  const [open, setOpen] = useState<Province | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <header className="flex items-center gap-4">
        <ProgressRing value={lit.size} total={PROVINCES.length} size={72} />
        <div>
          <h1 className="font-display text-2xl font-extrabold">Your map</h1>
          <p className="text-sm text-muted">Tap a lit tile to read its fact card.</p>
        </div>
      </header>

      {ISLANDS.map((island) => (
        <section key={island} className="flex flex-col gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">{island}</h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {PROVINCES.filter((p) => p.island === island).map((p) => {
              const on = lit.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!on}
                  onClick={() => setOpen(p)}
                  className="glass flex min-h-24 flex-col items-center justify-center gap-1 p-2 text-center cursor-pointer disabled:cursor-default"
                  aria-label={on ? `${p.name}, found` : 'Not found yet'}
                >
                  <HexTile lit={on} size={36} />
                  <span className={`text-xs leading-tight ${on ? 'font-semibold' : 'text-muted'}`}>
                    {on ? p.name : '???'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 grid place-items-center bg-scrim px-4"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={open.name}
          >
            <GlassCard className="flex w-full max-w-sm flex-col gap-2 bg-bg-2 p-5">
              <div className="flex items-center gap-3">
                <HexTile lit size={44} />
                <div>
                  <p className="font-display text-xl font-extrabold">{open.name}</p>
                  <p className="text-sm text-muted">{open.region}</p>
                </div>
              </div>
              <p className="leading-relaxed">{open.fact}</p>
              <button
                type="button"
                autoFocus
                className="mt-2 h-11 rounded-button bg-glass-strong font-semibold cursor-pointer"
              >
                Close
              </button>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
