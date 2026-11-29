import { CLUE_MS } from '../game/scoring';

const R = 26;
const C = 2 * Math.PI * R;

/** Circular timer that drains clockwise; turns coral under 5 seconds. */
export function TimerRing({
  elapsedMs,
  totalMs = CLUE_MS,
  size = 72,
}: {
  elapsedMs: number;
  totalMs?: number;
  size?: number;
}) {
  const left = Math.max(0, Math.ceil((totalMs - elapsedMs) / 1000));
  const frac = Math.max(0, 1 - elapsedMs / totalMs);
  const warn = left <= 5;
  return (
    <div
      className="relative shrink-0"
      style={{ width: size, height: size }}
      role="timer"
      aria-label={`${left} seconds left`}
    >
      <svg viewBox="0 0 64 64" width={size} height={size} className="-rotate-90">
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--glass-strong)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={R}
          fill="none"
          stroke={warn ? 'var(--accent)' : 'var(--primary)'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={C}
          // Negative offset empties the arc from its start, so it drains clockwise.
          strokeDashoffset={-C * (1 - frac)}
          style={{ transition: 'stroke 200ms' }}
        />
      </svg>
      <span
        className={`absolute inset-0 grid place-items-center font-display font-semibold text-xl tabular ${warn ? 'text-accent' : 'text-text'}`}
        aria-hidden
      >
        {left}
      </span>
    </div>
  );
}
