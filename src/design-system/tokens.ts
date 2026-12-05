// Read from Figma Design System 107:3169, 242:2148 and 131:7080.
export const colors = {
  neutral: {
    100: '#FFFFFF',
    200: '#D7D7D7',
    300: '#A6A6A6',
    400: '#82878C',
    500: '#7A7A7A',
    600: '#444B52',
    700: '#30363D',
    800: '#1D2127',
    900: '#212121',
  },
  // Figma final (wgVo3Yl58GDdtaiIeDZOAx) Primary ramp. 100 is the white card surface;
  // 50 is the screen tint and 250 the Primary/200 progress track.
  primary: {
    50: '#F5F8FF',
    100: '#FFFFFF',
    200: '#DFEBFF',
    250: '#BED7FF',
    300: '#A0C2FF',
    400: '#80ADFF',
    500: '#6099FF',
    600: '#4784EA',
    700: '#2763CA',
    800: '#0843AB',
    900: '#002B76',
  },
  green: { soft: '#EFFFDA', text: '#3D6B00' },
  yellow: { soft: '#FFF3DB', text: '#7A7A7A' },
} as const;

// Figma variables (Design System): accent ramps, screen background and card shadow.
export const figma = {
  screen: '#F5F8FF',
  // Caption text: #002B76 at 80%.
  muted: 'rgba(0,43,118,0.7)',
  red: { 100: '#FFE1E0', 200: '#FFBCBC', 300: '#D32929', 400: '#D32929', 500: '#B30000' },
  yellow: { 100: '#FFF3DB', 200: '#FFEAC5', 300: '#FFD58B', 400: '#FFC054', 500: '#FFAE00' },
  green: { 100: '#EFFFDA', 200: '#D3ECB7', 300: '#94C066', 400: '#69992A', 500: '#3D6B00' },
  purple: { 100: '#F2EFFF', 200: '#E5E0FF', 300: '#C8BCFF', 400: '#8E7CE0', 500: '#5341A3' },
  // Figma effect "card": 0 2 8 -2 Border/effect (#A0C2FF @ 50%).
  cardShadow: {
    shadowColor: '#A0C2FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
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
  caption: 12,
  buttonLarge: 18,
  buttonMedium: 15,
  buttonSmall: 12,
} as const;

export const buttonSizes = { large: 48, medium: 40, small: 32 } as const;
export const radius = {
  input: 10,
  buttonLarge: 12,
  buttonMedium: 10,
  buttonSmall: 8,
  card: 16,
  pill: 24,
} as const;

// Semantic color tokens for convenient local and shared usage across components
export const themeColors = {
  // Primary brand palette (Blue - LifeLab)
  primary: colors.primary[700], // #2763CA - màu chủ đạo chính
  primaryHover: colors.primary[600], // #4784EA - màu nút bấm chính
  primaryAccent: colors.primary[500], // #6099FF
  primarySoft: colors.primary[100], // #F5F8FF - nền nhẹ
  primaryLight: colors.primary[200], // #DFEBFF - nền thẻ / badge / placeholder
  primaryBorder: colors.primary[300], // #A0C2FF - viền thẻ
  primaryNavy: colors.primary[800], // #0843AB - shadow nút / chữ phụ đậm
  primaryDark: colors.primary[900], // #002B76 - tiêu đề đậm

  // Gamification & Specs (from Figma)
  starGold: '#F5A623',
  starSoft: colors.yellow.soft, // #FBE3B7
  starText: '#8A5300',
  successGreen: colors.green.soft, // #E0FDC1
  successText: colors.green.text, // #4A8419
  fireOrange: '#FF7A45', // Streak icon
  fireSoft: '#FFE7BA',
  errorRed: '#E53935',
  errorSoft: '#FFECEB',

  // Surfaces & Borders
  surface: colors.neutral[100], // #FFFFFF
  background: '#F7FAFC',
  border: colors.primary[200], // #DFEBFF
  borderNeutral: colors.neutral[200], // #D7D7D8

  // Typography
  textPrimary: colors.neutral[900], // #0B0D10
  textSecondary: colors.neutral[600], // #444B52
  textMuted: colors.neutral[500], // #5A5F65
  textDisabled: colors.neutral[300], // #ADAFB1
} as const;

// Shadow tokens from Figma Design System (Node 8:2, 131:7080, 428:14221)
export const shadows = {
  // 3D bottom bevel for buttons (Figma 131:7080)
  buttonBevelLarge: {
    borderBottomWidth: 4,
    borderBottomColor: colors.primary[800],
  },
  buttonBevelMedium: {
    borderBottomWidth: 3,
    borderBottomColor: colors.primary[800],
  },
  buttonBevelSmall: {
    borderBottomWidth: 2.5,
    borderBottomColor: colors.primary[800],
  },
  buttonBevelDisabled: {
    borderBottomWidth: 4,
    borderBottomColor: colors.neutral[300],
  },

  // Elevation drop shadows for cards & containers
  card: {
    shadowColor: '#0843AB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  cardSubtle: {
    shadowColor: '#0843AB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  search: {
    shadowColor: '#2763CA',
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
    shadowColor: '#002B76',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
} as const;
