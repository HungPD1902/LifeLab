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
// Capriola has a single weight (Regular), so Figma draws every Capriola style, from
// Caption to Heading, with that one weight: only the size changes. The app does the same.
// Capriola has no Vietnamese letters, so the bundled file is Capriola Regular with the
// Vietnamese letters added (assets/fonts/OFL.txt). Its Latin letters are Capriola's own.
export const designFont = 'LifeLabRounded-Regular';
export function useDesignFont() {
  const design = useDesign();
  const ready = useContext(FontReadyContext);
  return design && ready ? designFont : undefined;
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
