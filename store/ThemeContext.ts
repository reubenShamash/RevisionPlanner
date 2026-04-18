import { createContext } from 'react';

export interface Theme {
  bg: string;
  card: string;
  surface: string;
  border: string;
  text: string;
  subtext: string;
  muted: string;
  tabBar: string;
  tabBorder: string;
  inputBg: string;
  fab: string;
  fabText: string;
  accent: string;
}

export const darkTheme: Theme = {
  bg: '#000000',
  card: '#1C1C1E',
  surface: '#2C2C2E',
  border: '#3A3A3C',
  text: '#FFFFFF',
  subtext: '#9CA3AF',
  muted: '#6B7280',
  tabBar: '#000000',
  tabBorder: '#1C1C1E',
  inputBg: '#1C1C1E',
  fab: '#00C950',
  fabText: '#FFFFFF',
  accent: '#00C950',
};

export const lightTheme: Theme = {
  bg: '#F2F2F7',
  card: '#FFFFFF',
  surface: '#E5E5EA',
  border: '#D1D1D6',
  text: '#000000',
  subtext: '#6B6B6B',
  muted: '#AEAEB2',
  tabBar: '#FFFFFF',
  tabBorder: '#D1D1D6',
  inputBg: '#F2F2F7',
  fab: '#16A34A',
  fabText: '#FFFFFF',
  accent: '#16A34A',
};

interface ThemeContextValue {
  theme: Theme;
  isDark: boolean;
  toggle: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  isDark: true,
  toggle: () => {},
});
