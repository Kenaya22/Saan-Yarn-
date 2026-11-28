import { motion, type HTMLMotionProps } from 'framer-motion';
import { playTap } from '../audio/sfx';

type Props = HTMLMotionProps<'button'> & { variant?: 'primary' | 'ghost' };

export function PrimaryButton({ className = '', variant = 'primary', children, onClick, ...rest }: Props) {
  const look =
    variant === 'primary'
      ? 'text-ink bg-linear-to-b from-primary to-primary-2 shadow-[var(--glow-primary)]'
      : 'glass text-text';
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ y: 2, scale: 0.99, boxShadow: variant === 'primary' ? 'var(--glow-primary-pressed)' : undefined }}
      onClick={(e) => {
        playTap();
        onClick?.(e);
      }}
      className={`h-14 px-6 rounded-button font-display font-semibold text-lg inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${look} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
