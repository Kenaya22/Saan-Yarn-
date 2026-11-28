import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** Counts a number up from 0 over `ms` (instantly with reduced motion). */
export function CountUp({ value, ms = 800, delay = 0 }: { value: number; ms?: number; delay?: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) return setShown(value);
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t + delay;
      const p = Math.min(1, Math.max(0, (t - start) / ms));
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, ms, delay, reduce]);
  return <span className="tabular">{shown.toLocaleString('en-US')}</span>;
}
