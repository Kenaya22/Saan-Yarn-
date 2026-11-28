import { useState } from 'react';
import { useProgress } from '../store/useProgress';
import { GlassCard } from '../components/GlassCard';
import { Logo } from '../components/Logo';
import { playCorrect } from '../audio/sfx';
import { engine } from '../audio/engine';

function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex min-h-14 cursor-pointer items-center justify-between gap-4 p-4">
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="peer sr-only"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-pill bg-glass-strong transition-colors peer-checked:bg-primary peer-focus-visible:outline-3 peer-focus-visible:outline-accent after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-pill after:bg-text after:transition-transform peer-checked:after:translate-x-5"
      />
    </label>
  );
}

export function Settings() {
  const { settings, setSetting, reset } = useProgress();
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-6">
      <h1 className="font-display text-2xl font-extrabold">Settings</h1>
      <GlassCard className="divide-y divide-glass-border">
        <Toggle
          label="Sound effects"
          hint="Chimes, buzzes and the countdown tick"
          on={settings.sound}
          onChange={(v) => {
            setSetting('sound', v);
            engine.unlock();
            if (v) {
              engine.sfxOn = true;
              playCorrect();
            }
          }}
        />
        <Toggle
          label="Music"
          hint="Island tunes on the menu and during rounds"
          on={settings.music}
          onChange={(v) => setSetting('music', v)}
        />
        <Toggle
          label="Haptics"
          hint="Buzz on wrong answers (phones only)"
          on={settings.haptics}
          onChange={(v) => setSetting('haptics', v)}
        />
      </GlassCard>
      <GlassCard className="flex flex-col gap-3 p-4">
        <div>
          <p className="font-semibold">Reset progress</p>
          <p className="text-sm text-muted">Clears your map, best scores and stats on this device.</p>
        </div>
        {confirming ? (
          <div className="flex gap-2">
            <button
              type="button"
              className="h-11 flex-1 rounded-button bg-danger font-semibold text-ink cursor-pointer"
              onClick={() => {
                reset();
                setConfirming(false);
              }}
            >
              Yes, reset
            </button>
            <button
              type="button"
              className="h-11 flex-1 rounded-button bg-glass-strong font-semibold cursor-pointer"
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="h-11 rounded-button border border-danger font-semibold text-danger cursor-pointer"
            onClick={() => setConfirming(true)}
          >
            Reset progress
          </button>
        )}
      </GlassCard>
      <div className="flex flex-col items-center gap-1 pt-4 text-center text-sm text-muted">
        <Logo size="sm" />
        <p>v0.2 · Filipino language and more modes are on the way.</p>
      </div>
    </div>
  );
}
