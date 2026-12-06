import { createContext, PropsWithChildren, useContext } from 'react';
import { screenFrames, uiSources } from './coverage';
import { colors, themeColors } from './tokens';
import type { ScreenId } from '../data/screens';

const DesignContext = createContext(false);
const ScreenContext = createContext('');
export const FontReadyContext = createContext(false);
const wireframe = {
  ink: '#202020',
  muted: '#858585',
  line: '#dedede',
  light: '#f5f5f5',
  fill: '#d9d9d9',
  white: '#fff',
  accent: '#202020',
  strong: '#202020',
  primary: '#202020',
  primaryHover: '#333333',
  primaryLight: '#f0f0f0',
  primarySoft: '#f9f9f9',
  cardBg: '#ffffff',
  star: '#858585',
  starBg: '#f5f5f5',
  success: '#555555',
  successBg: '#eeeeee',
  fire: '#666666',
  fireBg: '#eeeeee',
  border: '#dedede',
};
const design = {
  ink: colors.primary[900],
  // Figma "Text/caption": Text/primary at 70% opacity (#002B76B2).
  muted: 'rgba(0,43,118,0.7)',
  line: colors.primary[100],
  light: colors.neutral[50],
  fill: colors.primary[100],
  white: colors.neutral[50],
  accent: colors.primary[500],
  strong: colors.primary[800],
  primary: themeColors.primary,
  primaryHover: themeColors.primaryHover,
  primaryLight: themeColors.primaryLight,
  primarySoft: themeColors.primarySoft,
  cardBg: colors.neutral[50],
  star: themeColors.starGold,
  starBg: themeColors.starSoft,
  success: themeColors.successText,
  successBg: themeColors.successGreen,
  fire: themeColors.fireOrange,
  fireBg: themeColors.fireSoft,
  border: colors.primary[100],
};

export function DesignProvider({ screen, children }: PropsWithChildren<{ screen: string }>) {
  return (
    <DesignContext.Provider value={!!uiSources[screen as ScreenId]}>
      <ScreenContext.Provider value={screen}>{children}</ScreenContext.Provider>
    </DesignContext.Provider>
  );
}
export function useDesign() {
  return useContext(DesignContext);
}
export function usePalette() {
  return useDesign() ? design : wireframe;
}
// Figma uses Capriola for text and Baloo 2 for numbers (Design System text styles).
// Capriola ships one weight and no Vietnamese, so the app bundles "LifeLab Rounded":
// Capriola extended with the Vietnamese letters and Light → Bold weights (assets/fonts).
// Native platforms cannot fake weights for a custom font, so each weight is its own family.
export type DesignWeight = 300 | 400 | 500 | 600 | 700;
export const designFonts: Record<DesignWeight, string> = {
  300: 'LifeLabRounded-Light',
  400: 'LifeLabRounded-Regular',
  500: 'LifeLabRounded-Medium',
  600: 'LifeLabRounded-SemiBold',
  700: 'LifeLabRounded-Bold',
};
/** Snaps a CSS/RN weight (Figma uses 330, 550, 650…) to the nearest bundled weight. */
export function toDesignWeight(weight: unknown, fallback: DesignWeight = 400): DesignWeight {
  if (weight === undefined || weight === null) return fallback;
  const n =
    weight === 'bold' ? 700 : weight === 'normal' ? 400 : Number.parseInt(String(weight), 10);
  if (Number.isNaN(n)) return fallback;
  if (n <= 350) return 300;
  if (n <= 450) return 400;
  if (n <= 550) return 500;
  if (n <= 640) return 600;
  return 700;
}
// Figma text styles (Design System): Note/Caption 10 Light, Note/Chip 10 Regular,
// Body/B12 12 Light, Button/B12 12 Medium, Body/B14 14 Regular, Note/Label 14 Medium,
// Button/B16 16 SemiBold, Heading/Title 18 SemiBold, Heading/H20 20 Medium.
// Plain text up to 12px is Light; `bold` picks the emphasised style for the size.
export function figmaTextWeight(size: number, bold: boolean): DesignWeight {
  if (!bold) return size <= 12 ? 300 : 400;
  if (size <= 10) return 400;
  if (size <= 14 || size === 20) return 500;
  return 600;
}
export function useDesignFont(weight: DesignWeight = 400) {
  const design = useDesign();
  const ready = useContext(FontReadyContext);
  return design && ready ? designFonts[weight] : undefined;
}
export function useNumberFont(weight: 400 | 500 | 600 | 700 = 400) {
  const design = useDesign();
  const ready = useContext(FontReadyContext);
  if (!design || !ready) return undefined;
  return weight === 700
    ? 'Baloo2_700Bold'
    : weight === 600
      ? 'Baloo2_600SemiBold'
      : weight === 500
        ? 'Baloo2_500Medium'
        : 'Baloo2_400Regular';
}
/** Background, header line and body top padding of the current screen's Figma frame. */
export function useScreenFrame() {
  const screen = useContext(ScreenContext);
  const frame = screenFrames[screen as ScreenId] ?? {};
  return { background: '#FFFFFF', headerLine: false, ...frame };
}
