import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export function Stars({ count, size = 40, animate = false }: { count: number; size?: number; animate?: boolean }) {
  return (
    <div className="flex gap-2" role="img" aria-label={`${count} of 3 stars`}>
      {[0, 1, 2].map((i) => {
        const on = i < count;
        return (
          <motion.span
            key={i}
            initial={animate ? { scale: 0, rotate: -30 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 12, delay: animate ? 0.9 + i * 0.2 : 0 }}
          >
            <Star
              size={size}
              strokeWidth={1.75}
              fill={on ? 'var(--gold)' : 'transparent'}
              color={on ? 'var(--gold)' : 'var(--muted)'}
            />
          </motion.span>
        );
      })}
    </div>
  );
}
