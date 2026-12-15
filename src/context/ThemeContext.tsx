import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react';

export type ThemeMode = 'light' | 'dark';
export type ColorMode = 'teal' | 'royal' | 'navy' | 'gold';

export interface ColorModeOption {
  id: ColorMode;
  label: string;
  shortLabel: string;
  crestPart: string;
  primary: string;
  secondary: string;
}

export const COLOR_MODES: ColorModeOption[] = [
  {
    id: 'teal',
    label: 'Emerald Teal',
    shortLabel: 'Teal',
    crestPart: 'Shield & Hills',
    primary: '#00a98d',
    secondary: '#0066b3',
  },
  {
    id: 'royal',
    label: 'Royal Sky',
    shortLabel: 'Royal',
    crestPart: 'Upper Sky & Ribbon',
    primary: '#0066b3',
    secondary: '#0c82d6',
  },
  {
    id: 'navy',
    label: 'Crest Navy',
    shortLabel: 'Navy',
    crestPart: 'Horizon & Frame',
    primary: '#0e2c62',
    secondary: '#3b66b8',
  },
  {
    id: 'gold',
    label: 'Golden Sun',
    shortLabel: 'Gold',
    crestPart: 'Rising Sun & Beams',
    primary: '#d99b00',
    secondary: '#fec907',
  },
];

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => void;
  cycleColorMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'educators-alghafoor-theme';
const COLOR_STORAGE_KEY = 'educators-alghafoor-color-mode';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function isValidColorMode(value: string | null): value is ColorMode {
  return value === 'teal' || value === 'royal' || value === 'navy' || value === 'gold';
}

function applyThemeToDocument(mode: ThemeMode, colorMode: ColorMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.classList.toggle('light', mode === 'light');
  root.style.colorScheme = mode;
  root.dataset.theme = mode;
  root.dataset.colorMode = colorMode;
}

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return 'light';
}

function getInitialColorMode(): ColorMode {
  if (typeof window === 'undefined') return 'teal';
  try {
    const saved = window.localStorage.getItem(COLOR_STORAGE_KEY);
    if (isValidColorMode(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
  return 'teal';
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);
  const [colorMode, setColorModeState] = useState<ColorMode>(getInitialColorMode);

  useIsomorphicLayoutEffect(() => {
    applyThemeToDocument(theme, colorMode);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
      window.localStorage.setItem(COLOR_STORAGE_KEY, colorMode);
    } catch {
      // Ignore storage write errors
    }
  }, [theme, colorMode]);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setColorMode = useCallback((mode: ColorMode) => {
    setColorModeState(mode);
  }, []);

  const cycleColorMode = useCallback(() => {
    setColorModeState((prev) => {
      const idx = COLOR_MODES.findIndex((c) => c.id === prev);
      return COLOR_MODES[(idx + 1) % COLOR_MODES.length].id;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark: theme === 'dark',
      setTheme,
      toggleTheme,
      colorMode,
      setColorMode,
      cycleColorMode,
    }),
    [theme, setTheme, toggleTheme, colorMode, setColorMode, cycleColorMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
