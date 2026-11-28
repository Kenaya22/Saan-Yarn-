import { motion, useReducedMotion } from 'framer-motion';

/** "Saan ’Yarn?" wordmark: live text, coral apostrophe and question mark. */
export function Logo({ size = 'md', animate = false }: { size?: 'sm' | 'md' | 'lg'; animate?: boolean }) {
  const reduce = useReducedMotion();
  const cls = { sm: 'text-2xl', md: 'text-4xl', lg: 'text-5xl sm:text-6xl' }[size];
  const play = animate && !reduce;
  return (
    <span
      className={`font-display font-extrabold tracking-tight leading-none inline-flex items-baseline ${cls}`}
      aria-label="Saan ’Yarn?"
      role="img"
    >
      <motion.span
        aria-hidden
        initial={play ? { opacity: 0, x: -24 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        Saan&nbsp;
      </motion.span>
      <motion.span
        aria-hidden
        initial={play ? { opacity: 0, x: -24 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
      >
        <span className="text-accent">’</span>Yarn
      </motion.span>
      <motion.span
        aria-hidden
        className="text-accent inline-block"
        initial={play ? { opacity: 0, y: -40 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={play ? { type: 'spring', stiffness: 500, damping: 14, delay: 0.55 } : { duration: 0 }}
      >
        ?
      </motion.span>
    </span>
  );
}
