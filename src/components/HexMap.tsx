import { useMemo } from 'react';
import type { Province } from '../game/types';

const R = 10; // hex "radius" in SVG units (pointy-top)
const W = Math.sqrt(3) * R; // hex width
const ROW_H = 1.5 * R;

function hexPath(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
  return `M${pts.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')}Z`;
}

export function tileCenter(p: Province) {
  const { col, row } = p.tile;
  return { x: W / 2 + col * W + (row % 2 ? W / 2 : 0), y: R + row * ROW_H };
}

interface Props {
  provinces: readonly Province[];
  lit: ReadonlySet<string>;
  selected: string | null;
  /** Dim tiles outside this region/island (null = show all). */
  focus: string | null;
  onSelect: (p: Province) => void;
}

/** Stylized map of the Philippines: one rounded hexagon per province, placed by rough geography. */
export function HexMap({ provinces, lit, selected, focus, onSelect }: Props) {
  const { width, height } = useMemo(() => {
    const cols = Math.max(...provinces.map((p) => p.tile.col)) + 1;
    const rows = Math.max(...provinces.map((p) => p.tile.row)) + 1;
    return { width: cols * W + W / 2, height: rows * ROW_H + R / 2 + 2 };
  }, [provinces]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="group" aria-label="Map of provinces">
      <defs>
        <filter id="tile-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* Island-group labels */}
      {[
        ['Luzon', 1.2, 4],
        ['Visayas', 1.2, 16.5],
        ['Mindanao', 0.8, 24.5],
      ].map(([label, col, row]) => (
        <text
          key={label as string}
          x={(col as number) * W}
          y={(row as number) * ROW_H}
          className="fill-muted font-display text-[7px] font-semibold uppercase tracking-[0.2em]"
        >
          {label}
        </text>
      ))}
      {provinces.map((p) => {
        const { x, y } = tileCenter(p);
        const on = lit.has(p.id);
        const sel = selected === p.id;
        const dim = focus && p.region !== focus && p.island !== focus;
        return (
          <g
            key={p.id}
            role="button"
            tabIndex={0}
            aria-label={`${on ? p.name : 'Unknown province'}, ${p.region}${on ? ', found' : ', not found yet'}`}
            aria-pressed={sel}
            onClick={() => onSelect(p)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(p);
              }
            }}
            className="cursor-pointer outline-none [&:focus-visible>path]:stroke-accent"
            style={{ opacity: dim ? 0.25 : 1, transition: 'opacity 200ms' }}
          >
            <path
              d={hexPath(x, y, R - 1.1)}
              fill={on ? 'var(--primary)' : 'var(--glass)'}
              stroke={sel ? 'var(--accent)' : on ? 'var(--primary)' : 'var(--muted)'}
              strokeWidth={sel ? 2 : 0.9}
              strokeLinejoin="round"
              filter={on ? 'url(#tile-glow)' : undefined}
              className={on ? 'hex-lit' : undefined}
            />
          </g>
        );
      })}
    </svg>
  );
}
