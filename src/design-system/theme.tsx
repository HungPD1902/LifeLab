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
  // Figma Text/primary (#004571).
  ink: colors.primary[800],
  // Figma "Text/caption": Text/primary at 70% opacity (#00304EB2).
  muted: 'rgba(0,48,78,0.7)',
  line: colors.primary[100],
  light: colors.neutral[50],
  fill: colors.primary[100],
  white: colors.neutral[50],
  accent: colors.primary[400],
  // Selected chips and tabs: Primary/700 (#005890).
  strong: colors.primary[700],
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
// Figma (Design System 2026-12) draws all text in Quicksand: Caption Light, Body, Label and Chip
// Medium 500, Title SemiBold 600, Heading and Button Bold 700. It has no Regular text any more, so
// the default weight (400) is drawn in Medium. Numbers stay in Baloo 2. Each weight is its
// own bundled file (assets/fonts/quicksand, SIL OFL), picked by family name so phones never
// synthesise a fake bold.
export type FontWeight = 300 | 400 | 500 | 600 | 700;
export const designFonts: Record<FontWeight, string> = {
  300: 'Quicksand_300Light',
  400: 'Quicksand_500Medium',
  500: 'Quicksand_500Medium',
  600: 'Quicksand_600SemiBold',
  700: 'Quicksand_700Bold',
};
export const designFont = designFonts[400];
/** Nearest bundled Quicksand weight for a style's fontWeight ('bold', '650', 700…). */
export function fontWeightOf(value: unknown, fallback: FontWeight = 400): FontWeight {
  const n = value === 'bold' ? 700 : value === 'normal' ? 400 : Number(value);
  if (!Number.isFinite(n)) return fallback;
  // Figma's Note/Caption is Quicksand Light at weight 350.
  return n >= 650 ? 700 : n >= 550 ? 600 : n >= 450 ? 500 : n >= 375 ? 400 : 300;
}
export function useDesignFont(weight: FontWeight = 400) {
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
  // Every 2026-12 UI frame sits on Bgr/surface (#F7FCFF) unless coverage.ts says otherwise.
  return { background: '#F7FCFF', headerLine: false, ...frame };
}
