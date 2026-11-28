import { useEffect, useState, type ComponentType } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ChartColumn, Map as MapIcon, Play, Settings as SettingsIcon } from 'lucide-react';
import { useGame } from './store/useGame';
import { Logo } from './components/Logo';
import { Home } from './screens/Home';
import { MapTab } from './screens/MapTab';
import { Stats } from './screens/Stats';
import { Settings } from './screens/Settings';
import { Question } from './screens/Question';
import { Results } from './screens/Results';

type Tab = 'play' | 'map' | 'stats' | 'settings';

const TABS: { id: Tab; label: string; icon: ComponentType<{ size?: number }>; screen: ComponentType }[] = [
  { id: 'play', label: 'Play', icon: Play, screen: Home },
  { id: 'map', label: 'Map', icon: MapIcon, screen: MapTab },
  { id: 'stats', label: 'Stats', icon: ChartColumn, screen: Stats },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, screen: Settings },
];

const screenMotion = {
  initial: { opacity: 0, x: 24 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -24 },
  transition: { duration: 0.25, ease: 'easeOut' as const },
};

function Splash() {
  return (
    <motion.div
      key="splash"
      className="relative z-10 grid min-h-dvh place-items-center"
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex flex-col items-center gap-3">
        <Logo size="lg" animate />
        <motion.p
          className="text-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          Where’s that?
        </motion.p>
      </div>
    </motion.div>
  );
}

function TabBar({ tab, setTab }: { tab: Tab; setTab: (t: Tab) => void }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-glass-border bg-bg-2/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:inset-y-0 md:left-0 md:right-auto md:w-56 md:border-r md:border-t-0 md:pb-0"
    >
      <div className="hidden px-5 pb-4 pt-6 md:block">
        <Logo size="sm" />
      </div>
      <ul className="mx-auto flex max-w-xl md:flex-col md:gap-1 md:px-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <li key={id} className="flex-1">
              <button
                type="button"
                onClick={() => setTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors md:h-12 md:flex-row md:justify-start md:gap-3 md:rounded-button md:px-4 md:text-base ${
                  active ? 'text-primary md:bg-glass-strong' : 'text-muted hover:text-text'
                }`}
              >
                <Icon size={22} />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function App() {
  const [splash, setSplash] = useState(true);
  const [tab, setTab] = useState<Tab>('play');
  const phase = useGame((s) => s.phase);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 1500);
    return () => clearTimeout(t);
  }, []);

  const inGame = phase === 'playing' || phase === 'feedback';
  const view = splash ? 'splash' : inGame ? 'game' : phase === 'results' ? 'results' : `tab-${tab}`;
  const Screen = TABS.find((t) => t.id === tab)!.screen;

  return (
    <MotionConfig reducedMotion="user">
      <div className="waves" aria-hidden />
      <AnimatePresence mode="wait">
        {splash ? (
          <Splash />
        ) : (
          <motion.main key={view} className="relative z-10" {...screenMotion}>
            {inGame ? (
              <Question />
            ) : phase === 'results' ? (
              <Results />
            ) : (
              <div className="pb-24 md:pb-0 md:pl-56">
                <Screen />
              </div>
            )}
          </motion.main>
        )}
      </AnimatePresence>
      {!splash && !inGame && phase !== 'results' && <TabBar tab={tab} setTab={setTab} />}
    </MotionConfig>
  );
}
