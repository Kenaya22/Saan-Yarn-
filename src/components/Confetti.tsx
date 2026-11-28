import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';

const COLORS = ['var(--primary)', 'var(--accent)', 'var(--gold)', 'var(--success)', 'var(--text)'];

/** A short burst of small SVG shapes. Renders nothing with reduced motion. */
export function Confetti({ pieces = 26 }: { pieces?: number }) {
  const reduce = useReducedMotion();
  const bits = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => {
        const angle = (Math.PI * 2 * i) / pieces + Math.random() * 0.4;
        const dist = 90 + Math.random() * 110;
        return {
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 40,
          rot: Math.random() * 540 - 270,
          color: COLORS[i % COLORS.length],
          shape: i % 3,
        };
      }),
    [pieces],
  );
  if (reduce) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/3 z-30" aria-hidden>
      {bits.map((b, i) => (
        <motion.svg
          key={i}
          width="12"
          height="12"
          viewBox="0 0 12 12"
          className="absolute"
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.6 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 120], opacity: [1, 1, 0], rotate: b.rot, scale: 1 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
        >
          {b.shape === 0 && <rect x="1" y="3" width="10" height="6" rx="1.5" fill={b.color} />}
          {b.shape === 1 && <circle cx="6" cy="6" r="4.5" fill={b.color} />}
          {b.shape === 2 && <polygon points="6,1 11,11 1,11" fill={b.color} />}
        </motion.svg>
      ))}
    </div>
  );
}
