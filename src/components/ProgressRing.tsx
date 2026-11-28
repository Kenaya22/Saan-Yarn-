export function ProgressRing({ value, total, size = 64 }: { value: number; total: number; size?: number }) {
  const R = 26;
  const C = 2 * Math.PI * R;
  const frac = total ? value / total : 0;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 64 64" width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={R} fill="none" stroke="var(--glass-strong)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={R}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - frac)}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-semibold tabular">
        {Math.round(frac * 100)}%
      </span>
    </div>
  );
}
