import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { STORAGE_KEYS } from '@/config/constants';
import type { ResolvedTheme, ThemeMode } from '@/types';

interface ThemeContextValue {
  /** User selection: 'system' | 'light' | 'dark'. */
  theme: ThemeMode;
  /** Effective theme after resolving 'system'. */
  resolvedTheme: ResolvedTheme;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  /** Toggle between explicit light / dark based on the currently resolved theme. */
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const PREFERS_DARK = '(prefers-color-scheme: dark)';

function getSystemDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia(PREFERS_DARK).matches;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  const stored = window.localStorage.getItem(STORAGE_KEYS.theme);
  if (stored === 'light' || stored === 'dark' || stored === 'system') {
    return stored;
  }
  return 'system';
}

function resolveTheme(mode: ThemeMode, systemDark: boolean): ResolvedTheme {
  if (mode === 'system') return systemDark ? 'dark' : 'light';
  return mode;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [systemDark, setSystemDark] = useState<boolean>(getSystemDark);

  // React to operating-system theme changes.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia(PREFERS_DARK);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedTheme = resolveTheme(theme, systemDark);

  // Apply the resolved theme to <html> and persist the user's selection.
  useEffect(() => {
    const root = document.documentElement;
    const isDark = resolvedTheme === 'dark';
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = resolvedTheme;
    window.localStorage.setItem(STORAGE_KEYS.theme, theme);
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) =>
      resolveTheme(prev, systemDark) === 'dark' ? 'light' : 'dark'
    );
  }, [systemDark]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      setTheme,
      toggleTheme,
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
