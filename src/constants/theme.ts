/**
 * ShelfTalk shared theme: colors (light + dark), spacing, radius.
 * Brand color is "savings green".
 */

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    textSecondary: '#60646C',
    background: '#F6F7F9',
    backgroundElement: '#EDEEF1',
    backgroundSelected: '#E0E1E6',
    card: '#FFFFFF',
    border: '#E3E5E8',
    primary: '#1E9E5A',
    primarySoft: '#E3F5EB',
    onPrimary: '#FFFFFF',
    priceDown: '#1E9E5A',
    priceUp: '#D93A3A',
    priceFlat: '#8B8D98',
    sponsored: '#B76E00',
    sponsoredSoft: '#FFF1D6',
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#A0A4AB',
    background: '#0B0D0E',
    backgroundElement: '#1C1F21',
    backgroundSelected: '#2E3135',
    card: '#16181A',
    border: '#2A2D30',
    primary: '#34C77B',
    primarySoft: '#123222',
    onPrimary: '#04130A',
    priceDown: '#34C77B',
    priceUp: '#FF6B6B',
    priceFlat: '#8B8D98',
    sponsored: '#FFB547',
    sponsoredSoft: '#3A2A0E',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;
export type ThemeColors = { [K in ThemeColor]: string };

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', rounded: 'normal', mono: 'monospace' },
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

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;
