import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CornerDownLeft, X } from 'lucide-react';
import { PROVINCES, PROVINCE_BY_ID } from '../game/provinces';
import { matchProvince, suggest } from '../game/match';

interface Props {
  /** Changes per question so the field resets. */
  questionKey: string;
  ruledOut: string[];
  /** Increments on every wrong guess, to shake the field. */
  wrongCount: number;
  disabled: boolean;
  onGuess: (provinceId: string) => void;
}

/** Hard mode: type the province, with an autocomplete list that opens upward. */
export function AnswerInput({ questionKey, ruledOut, wrongCount, disabled, onGuess }: Props) {
  const reduce = useReducedMotion();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const [hint, setHint] = useState('');

  useEffect(() => {
    setText('');
    setHint('');
    setActive(0);
    if (!disabled) inputRef.current?.focus({ preventScroll: true });
  }, [questionKey, disabled]);

  useEffect(() => {
    if (wrongCount) setText('');
  }, [wrongCount]);

  const options = useMemo(() => suggest(text, PROVINCES), [text]);

  const submit = (id?: string) => {
    if (disabled) return;
    // Explicit click > exact typed match > highlighted suggestion.
    const pick = id
      ? PROVINCE_BY_ID[id]
      : (matchProvince(text, PROVINCES) ?? (text.trim() ? options[active] : undefined));
    if (!pick) {
      setHint(text.trim() ? 'Pick a province from the list.' : 'Type a province name.');
      return;
    }
    if (ruledOut.includes(pick.id)) {
      setHint(`You already tried ${pick.name}.`);
      return;
    }
    setHint('');
    onGuess(pick.id);
    inputRef.current?.focus({ preventScroll: true });
  };

  const open = !disabled && text.trim().length > 0 && options.length > 0;

  return (
    <div className="flex flex-col gap-2">
      {ruledOut.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Wrong guesses">
          {ruledOut.map((id) => (
            <li
              key={id}
              className="inline-flex items-center gap-1 rounded-pill border border-danger bg-danger-soft px-2.5 py-1 text-sm"
            >
              <X size={14} className="text-danger" aria-hidden />
              <span className="line-through decoration-danger">{PROVINCE_BY_ID[id].name}</span>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="glass flex flex-col overflow-hidden p-1"
          >
            {options.map((p, i) => {
              const tried = ruledOut.includes(p.id);
              return (
                <li
                  key={p.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  aria-disabled={tried}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    if (!tried) submit(p.id);
                  }}
                  onPointerEnter={() => setActive(i)}
                  className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-base ${
                    i === active ? 'bg-glass-strong' : ''
                  } ${tried ? 'text-muted line-through' : ''}`}
                >
                  <span className="font-semibold">{p.name}</span>
                  <span className="truncate text-xs text-muted">{p.region}</span>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>

      <motion.form
        key={wrongCount}
        animate={wrongCount && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
        transition={{ duration: 0.3 }}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex gap-2"
      >
        <input
          ref={inputRef}
          value={text}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            setActive(0);
            setHint('');
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActive((a) => Math.min(a + 1, options.length - 1));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            }
          }}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          aria-label="Type the province"
          placeholder="Type the province…"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="go"
          className="glass h-14 min-w-0 flex-1 px-4 text-lg font-semibold text-text placeholder:font-normal placeholder:text-muted focus:outline-none focus-visible:outline-3 focus-visible:outline-accent"
        />
        <button
          type="submit"
          disabled={disabled}
          aria-label="Submit answer"
          className="grid h-14 w-14 shrink-0 cursor-pointer place-items-center rounded-button bg-linear-to-b from-primary to-primary-2 text-ink shadow-[var(--glow-primary)] disabled:opacity-50"
        >
          <CornerDownLeft size={22} />
        </button>
      </motion.form>
      <p className="min-h-5 text-sm text-accent" role="status">
        {hint}
      </p>
    </div>
  );
}
