import { motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';

export type ChoiceState = 'idle' | 'ruledOut' | 'correct' | 'answer' | 'dimmed';

interface Props {
  label: string;
  hotkey: number;
  state: ChoiceState;
  /** Changes every time this choice is picked wrong, to replay the shake. */
  shakeKey?: number;
  onPick: () => void;
}

const LOOK: Record<ChoiceState, string> = {
  idle: 'glass hover:bg-glass-strong',
  ruledOut: 'border border-danger bg-danger-soft text-text/70 rounded-card',
  correct: 'border-2 border-success bg-success-soft rounded-card',
  answer: 'border-2 border-success bg-success-soft rounded-card',
  dimmed: 'glass opacity-45',
};

export function ChoiceButton({ label, hotkey, state, shakeKey, onPick }: Props) {
  const reduce = useReducedMotion();
  const disabled = state !== 'idle';
  const icon =
    state === 'ruledOut' ? (
      <X size={20} className="text-danger" aria-label="wrong" />
    ) : state === 'correct' || state === 'answer' ? (
      <Check size={20} className="text-success" aria-label="correct" />
    ) : (
      <kbd
        className="hidden md:inline-grid place-items-center w-6 h-6 rounded-md bg-glass-strong text-xs text-muted font-body"
        aria-hidden
      >
        {hotkey}
      </kbd>
    );
  return (
    <motion.button
      key={state === 'ruledOut' ? `x${shakeKey}` : 'c'}
      type="button"
      disabled={disabled}
      onClick={onPick}
      animate={state === 'ruledOut' && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.3 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      className={`min-h-16 w-full px-4 py-3 text-left flex items-center justify-between gap-3 font-semibold text-base sm:text-lg leading-tight cursor-pointer disabled:cursor-default transition-colors ${LOOK[state]}`}
    >
      <span className={state === 'ruledOut' ? 'line-through decoration-danger' : ''}>{label}</span>
      {icon}
    </motion.button>
  );
}
