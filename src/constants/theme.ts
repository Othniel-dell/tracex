import '@/global.css';
import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#0f172a',
    textSecondary: '#475569',
    textMuted: '#64748b',
    background: '#f1f5f9',
    backgroundElement: '#ffffff',
    backgroundElevated: '#f8fafc',
    backgroundSelected: '#e2e8f0',
    border: '#cbd5e1',
    primary: '#1982ff',
    accent: '#0ea57a',
    success: '#16a34a',
    warning: '#d97706',
    danger: '#dc2626',
    info: '#0284c7',
    cardShadow: 'rgba(15, 23, 42, 0.08)',
  },
  dark: {
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    textMuted: '#64748b',
    background: '#0a1220',
    backgroundElement: '#11192a',
    backgroundElevated: '#162138',
    backgroundSelected: '#1e2c48',
    border: '#1f2d47',
    primary: '#1982ff',
    accent: '#20c997',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#38bdf8',
    cardShadow: 'rgba(0, 0, 0, 0.45)',
  },
} as const;

export type ThemePalette = typeof Colors.dark | typeof Colors.light;
export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 1100;
