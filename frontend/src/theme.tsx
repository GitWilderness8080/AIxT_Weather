import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type ThemeId =
  | 'apple'
  | 'coastal-dawn'
  | 'monsoon-archive'
  | 'sunny-minimal'
  | 'tropical-storm'
  | 'midnight-radar'
  | 'midnight'
  | 'aurora';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  description: string;
}

const STORAGE_KEY = 'weather-starter-theme';

export const THEMES: ThemeDefinition[] = [
  {
    id: 'coastal-dawn',
    name: 'Coastal Dawn',
    description: 'Soft sky gradients with misty glass and warm sunrise accents.',
  },
  {
    id: 'sunny-minimal',
    name: 'Sunny Minimal',
    description: 'Bright white surfaces with airy spacing and crisp typography.',
  },
  {
    id: 'monsoon-archive',
    name: 'Monsoon Archive',
    description: 'Slate fog surfaces with paper-like cards and restrained editorial contrast.',
  },
  {
    id: 'midnight-radar',
    name: 'Midnight Radar',
    description: 'Compact radar-console styling with neon grid contrast.',
  },
  {
    id: 'tropical-storm',
    name: 'Tropical Storm',
    description: 'Dense storm-desk styling with teal, cyan, and amber contrast.',
  },
  {
    id: 'apple',
    name: 'Apple',
    description: 'Current glassy blue-gray weather dashboard.',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    description: 'Darker navy surfaces with sharper cyan contrast.',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    description: 'Cool teal-and-emerald tones with a softer glow.',
  },
];

interface ThemeContextValue {
  theme: ThemeDefinition;
  themeId: ThemeId;
  themes: ThemeDefinition[];
  setThemeId: (themeId: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getTheme(themeId: ThemeId): ThemeDefinition {
  return THEMES.find((theme) => theme.id === themeId) ?? THEMES[0];
}

function readStoredTheme(): ThemeId {
  if (typeof window === 'undefined') return 'apple';
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return THEMES.some((theme) => theme.id === stored) ? (stored as ThemeId) : 'apple';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(readStoredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    window.localStorage.setItem(STORAGE_KEY, themeId);
  }, [themeId]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: getTheme(themeId),
      themeId,
      themes: THEMES,
      setThemeId,
    }),
    [themeId],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
