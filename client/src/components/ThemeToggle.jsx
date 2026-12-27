import { useEffect, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { spreadFrom } from '../lib/motion.js';
import { themeStore, useStore } from '../lib/storage.js';
import { MoonIcon, SunIcon } from './Icons.jsx';

const system = matchMedia('(prefers-color-scheme: dark)');

function useSystemTheme() {
  return useSyncExternalStore(
    (listener) => {
      system.addEventListener('change', listener);
      return () => system.removeEventListener('change', listener);
    },
    () => (system.matches ? 'dark' : 'light')
  );
}

export function useTheme() {
  const systemTheme = useSystemTheme();
  return useStore(themeStore) ?? systemTheme;
}

const apply = (theme) => {
  document.documentElement.dataset.theme = theme;
};

export default function ThemeToggle() {
  const theme = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';

  useEffect(() => apply(theme), [theme]);

  function handleClick(event) {
    spreadFrom(event.currentTarget, () => {
      flushSync(() => themeStore.set(next));
      apply(next);
    });
  }

  return (
    <button type="button" className="round-button" aria-label={`Switch to ${next} theme`} onClick={handleClick}>
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
