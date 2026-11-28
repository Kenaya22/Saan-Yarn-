import { motion, useReducedMotion } from 'framer-motion';

/** Rounded hexagon tile. Unlit = muted outline, lit = teal fill with glow pulse. */
export function HexTile({ lit, size = 56, pop = false }: { lit: boolean; size?: number; pop?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden
      initial={pop && !reduce ? { scale: 1 } : false}
      animate={pop && !reduce ? { scale: [1, 1.15, 1] } : undefined}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={lit ? { filter: 'drop-shadow(0 0 10px var(--primary))' } : undefined}
    >
      <path
        d="M50 6 L88 28 Q92 30.5 92 35 L92 65 Q92 69.5 88 72 L50 94 Q46 96 42 94 L12 72 Q8 69.5 8 65 L8 35 Q8 30.5 12 28 L42 6 Q46 4 50 6 Z"
        transform="translate(4 0)"
        fill={lit ? 'var(--primary)' : 'transparent'}
        stroke={lit ? 'var(--primary)' : 'var(--muted)'}
        strokeWidth="4"
      />
    </motion.svg>
  );
}
