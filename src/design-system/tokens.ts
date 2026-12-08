// Exactly the Figma variables (Design System page, Color 107:3168): same names, same values.
export const colors = {
  neutral: {
    50: '#FFFFFF',
    100: '#F4F4F4',
    200: '#D7D7D7',
    300: '#A6A6A6',
    400: '#909090',
    500: '#7A7A7A',
    600: '#646464',
    700: '#4E4E4E',
    800: '#373737',
    900: '#212121',
  },
  primary: {
    50: '#F7FCFF',
    100: '#D0F0FF',
    200: '#96DFFF',
    300: '#64CEFC',
    400: '#20B3F3',
    500: '#0096DC',
    600: '#0075B5',
    700: '#005890',
    800: '#004571',
    900: '#00304E',
  },
  green: { soft: '#EFFFDA', text: '#3D6B00' },
  yellow: { soft: '#FFF3DB', text: '#7A7A7A' },
} as const;

// Figma variables (Design System): accent ramps, screen background and card shadow.
export const figma = {
  screen: '#F7FCFF',
  // Caption text: Text/primary #00304E at 70%.
  muted: 'rgba(0,48,78,0.7)',
  red: { 100: '#FFE1E0', 200: '#FFBCBC', 300: '#FF9898', 400: '#D32929', 500: '#B30000' },
  yellow: { 100: '#FFF3DB', 200: '#FFEAC5', 300: '#FFD58B', 400: '#FFC054', 500: '#FFAE00' },
  green: { 100: '#EFFFDA', 200: '#C5ED90', 300: '#8CBC4D', 400: '#69992A', 500: '#3D6B00' },
  purple: { 100: '#F2EFFF', 200: '#E5E0FF', 300: '#C8BCFF', 400: '#816FD1', 500: '#5341A3' },
  // Figma effect "card": 0 2 8 -2 Border/effect (#96DFFF @ 50%).
  cardShadow: {
    shadowColor: '#96DFFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 2,
  },
  // Figma effect "card 2": 0 2 8 -4 Text/caption (#00304E @ 70%), on borderless list cards.
  card2Shadow: {
    shadowColor: '#00304E',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 2,
  },
} as const;

export const typography = {
  display: 36,
  h1: 28,
  h2: 24,
  h3: 20,
  title: 18,
  bodyLarge: 16,
  body: 14,
  bodySmall: 12,
  label: 14,
  caption: 10,
  buttonLarge: 18,
  buttonMedium: 16,
  buttonSmall: 12,
} as const;

export const buttonSizes = { large: 48, medium: 40, small: 32 } as const;
export const radius = {
  // Figma variables Radius/input 8, Radius/button 48 = 10, Radius/button 32 = 8, Radius/Frame 30.
  input: 8,
  buttonLarge: 10,
  buttonMedium: 10,
  buttonSmall: 8,
  card: 16,
  pill: 24,
} as const;

// Semantic color tokens for convenient local and shared usage across components
export const themeColors = {
  // Primary brand palette (sky blue, Figma Design System 2026-12)
  primary: colors.primary[400], // #20B3F3 - Button primary
  primaryHover: colors.primary[500], // #0096DC
  primaryAccent: colors.primary[400], // #20B3F3
  primarySoft: colors.neutral[50], // #FFFFFF - nền thẻ trắng
  primaryLight: colors.primary[100], // #D0F0FF - nền thẻ / badge / placeholder
  primaryBorder: colors.primary[200], // #96DFFF - Border/Light
  primaryNavy: colors.primary[600], // #0075B5 - Text/secondary, cạnh dưới nút
  primaryDark: colors.primary[900], // #00304E - Text/primary

  // Gamification & Specs (from Figma)
  starGold: '#FFAE00',
  starSoft: colors.yellow.soft,
  starText: '#8A5300',
  successGreen: colors.green.soft,
  successText: colors.green.text,
  fireOrange: '#FF7A45', // Streak icon
  fireSoft: '#FFE7BA',
  errorRed: '#D32929',
  errorSoft: '#FFE1E0',

  // Surfaces & Borders
  surface: colors.neutral[50], // #FFFFFF
  background: colors.primary[50], // #F7FCFF - Bgr/surface
  border: colors.primary[100], // #D0F0FF
  borderNeutral: colors.neutral[200], // #D7D7D7

  // Typography
  textPrimary: colors.primary[900], // #00304E - Text/primary
  textSecondary: colors.primary[600], // #0075B5 - Text/secondary
  textMuted: colors.neutral[500], // #7A7A7A - Text/disabled
  textDisabled: colors.neutral[500],
} as const;

// Shadow tokens from Figma Design System (Node 8:2, 131:7080, 428:14221)
export const shadows = {
  // 3D bottom bevel for buttons (Figma 131:7080)
  // Figma effect "button": inner shadow 0 -3 Primary/600.
  buttonBevelLarge: {
    borderBottomWidth: 3,
    borderBottomColor: colors.primary[600],
  },
  buttonBevelMedium: {
    borderBottomWidth: 3,
    borderBottomColor: colors.primary[600],
  },
  buttonBevelSmall: {
    borderBottomWidth: 2.5,
    borderBottomColor: colors.primary[600],
  },
  // Figma effect "button disable": inner shadow 0 -3 Neutral/500 on Bgr/disabled.
  buttonBevelDisabled: {
    borderBottomWidth: 3,
    borderBottomColor: colors.neutral[500],
  },

  // Elevation drop shadows for cards & containers
  card: {
    shadowColor: '#0075B5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardSubtle: {
    shadowColor: '#0075B5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  search: {
    shadowColor: '#20B3F3',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  banner: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  dialog: {
    shadowColor: '#00304E',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;

// Updated Figma palette of the "Đăng nhập/Đăng ký" frames: Text/primary, Text/secondary,
// Border/light, Button primary/600 with its primary/800 bottom edge.
export const authColors = {
  // Figma Text/primary of the "02 · Tài khoản" frames.
  text: '#004571',
  caption: 'rgba(0,48,78,0.7)',
  placeholder: 'rgba(0,69,113,0.5)',
  required: '#DF2F1F',
  link: '#0075B5',
  border: '#96DFFF',
  icon: '#0075B5',
  button: '#20B3F3',
  buttonPressed: '#64CEFC',
  buttonEdge: '#0075B5',
} as const;
