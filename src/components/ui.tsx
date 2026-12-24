import { Feather } from '@expo/vector-icons';
import {
  Children,
  ComponentProps,
  createContext,
  PropsWithChildren,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Image,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Circle, SvgXml } from 'react-native-svg';
import { figmaIcons } from './figma-icons';
import { useNavigation } from 'expo-router';
import { back, clearSlide, peekSlide, switchTab } from '../navigation';
import { reducedMotion, useCountUp, useGrow } from './motion';
import {
  useDesign,
  useDesignFont,
  fontWeightOf,
  useNumberFont,
  usePalette,
  useScreenFrame,
} from '../design-system/theme';
import {
  authColors,
  buttonSizes,
  colors,
  figma,
  radius,
  themeColors,
} from '../design-system/tokens';

export const C = {
  ink: '#202020',
  muted: '#858585',
  line: '#dedede',
  light: '#f5f5f5',
  fill: '#d9d9d9',
  white: '#fff',
};
const ButtonSizeContext = createContext<keyof typeof buttonSizes>('large');
// Header icons are Text/primary (#004571) in Figma; elsewhere icons default to #20B3F3.
const IconColorContext = createContext<string | undefined>(undefined);

export type IconName = ComponentProps<typeof Feather>['name'];
// Feather names used across the app, mapped to the Figma "Line" icon set.
const figmaIconFor: Record<string, string> = {
  home: 'home',
  grid: 'book',
  book: 'book',
  'book-open': 'book',
  users: 'multi-user',
  user: 'user',
  search: 'search-line',
  bell: 'bell',
  'chevron-left': 'left',
  'chevron-right': 'right',
  'chevron-down': 'down',
  'chevron-up': 'up',
  'arrow-left': 'arrow-left',
  'arrow-right': 'arrow-right',
  check: 'check',
  plus: 'plus',
  minus: '-',
  lock: 'lock',
  unlock: 'unlock',
  clock: 'clock',
  calendar: 'calendar',
  star: 'star',
  heart: 'heart',
  gift: 'gift',
  play: 'play',
  pause: 'pause',
  settings: 'setting',
  'log-out': 'log-out',
  'log-in': 'log-in',
  globe: 'globe',
  target: 'target',
  'help-circle': 'help-circle',
  info: 'info-circle',
  'more-vertical': 'more',
  'more-horizontal': 'more',
  x: 'close',
  'x-circle': 'x-circle',
  'message-circle': 'chat',
  award: 'medal',
  zap: 'fire',
  'rotate-ccw': 'retry',
  clipboard: 'task',
  'file-text': 'file',
  shield: 'sercurity',
  eye: 'eye',
  'eye-off': 'eye-off',
  copy: 'copy',
  edit: 'edit',
  'edit-2': 'edit',
  trash: 'trash',
  'trash-2': 'trash',
  share: 'share',
  'share-2': 'share',
  camera: 'camera',
  volume: 'volume',
  'volume-2': 'volume',
  sun: 'sun',
  moon: 'moon',
  'check-square': 'read',
  'bar-chart': 'chart',
  'bar-chart-2': 'chart',
  trophy: 'trophy',
  flag: 'flag',
  mail: 'mail',
  send: 'send',
  filter: 'filter',
  menu: 'menu',
  download: 'download',
  image: 'image',
  key: 'key',
  'alert-triangle': 'warning',
  'alert-circle': 'warning',
  music: 'music',
  mic: 'mic',
  list: 'list-ui',
  maximize: 'qr',
};
export function Icon({
  name,
  size = 20,
  color,
  filled,
}: {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
}) {
  const palette = usePalette();
  const design = useDesign();
  const key = figmaIcons[name] ? name : figmaIconFor[name];
  const xml = design && key && ((filled && figmaIcons[`filled-${key}`]) || figmaIcons[key]);
  if (xml)
    return <SvgXml xml={xml} width={size} height={size} color={color ?? colors.primary[400]} />;
  return <Feather name={name as IconName} size={size} color={color ?? palette.ink} />;
}
// Line heights of the Figma text styles, by font size.
const lineHeights: Record<number, number> = {
  10: 16,
  11: 16,
  12: 18,
  13: 20,
  14: 18,
  15: 22,
  16: 24,
  17: 24,
  18: 26,
  20: 28,
  24: 32,
  28: 38,
  32: 48,
};
export function T({
  children,
  style,
  muted,
  bold,
  center,
  num,
  size = 14,
  numberOfLines,
}: PropsWithChildren<{
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
  muted?: boolean;
  bold?: boolean;
  center?: boolean;
  /** Numbers use Baloo 2 in the Figma design (400 regular … 700 bold). */
  num?: boolean | 400 | 500 | 600 | 700;
  size?: number;
}>) {
  const palette = usePalette();
  const design = useDesign();
  // Quicksand has one file per weight: the weight comes from `bold` or the style's fontWeight.
  const weight = fontWeightOf(StyleSheet.flatten(style)?.fontWeight, bold ? 700 : 400);
  const textFont = useDesignFont(weight);
  const numberFont = useNumberFont(typeof num === 'number' ? num : bold ? 600 : 400);
  const fontFamily = num ? numberFont : textFont;
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[
        {
          fontSize: size,
          lineHeight: design ? (lineHeights[size] ?? Math.round(size * 1.5)) : size * 1.45,
          color: muted ? palette.muted : palette.ink,
          fontFamily,
          fontWeight: bold ? '700' : '400',
          textAlign: center ? 'center' : undefined,
        },
        style,
        // Quicksand and Baloo 2 pick their weight by family name: never synthesise a fake bold.
        fontFamily ? { fontWeight: 'normal' } : null,
      ]}
    >
      {children}
    </Text>
  );
}
export function Row({
  children,
  style,
  between,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle>; between?: boolean }>) {
  return (
    <View style={[S.row, between && { justifyContent: 'space-between' }, style]}>{children}</View>
  );
}
export function Gap({ size = 16 }: { size?: number }) {
  return <View style={{ height: size }} />;
}
export function Card({
  children,
  style,
  onPress,
  label,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }>) {
  const design = useDesign();
  // Figma Card_Skill / Card_task: white, rounded, soft drop shadow, no outline.
  const base = [
    S.card,
    design && {
      borderRadius: radius.card,
      borderWidth: 0,
      backgroundColor: '#fff',
      ...figma.cardShadow,
    },
  ];
  if (onPress)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [
          base,
          pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  return <View style={[base, style]}>{children}</View>;
}
export function Button({
  label,
  onPress,
  variant = 'primary',
  small,
  size,
  icon,
  iconRight,
  disabled,
  locked,
  danger,
  tint,
  style,
}: {
  label: string;
  onPress: () => void;
  /** Red destructive outline (Figma "Giải tán lớp"). */
  danger?: boolean;
  /** Overrides the primary fill and bottom edge (the auth screens' updated palette). */
  tint?: { fill: string; pressed: string; edge: string };
  variant?: 'primary' | 'outline' | 'soft' | 'text';
  small?: boolean;
  size?: keyof typeof buttonSizes;
  icon?: string;
  iconRight?: string;
  disabled?: boolean;
  /** Drawn like a disabled button, but it still works. */
  locked?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const design = useDesign();
  const palette = usePalette();
  const defaultSize = useContext(ButtonSizeContext);
  const dimension = size ?? (small ? 'small' : defaultSize);
  const primary = variant === 'primary';
  const outline = variant === 'outline';
  const soft = variant === 'soft';
  const textVariant = variant === 'text';
  // Figma "Button new" (2026-12): pill buttons with SN Pro ExtraBold labels: 48 (b22, 22/28,
  // +0.44 tracking), 40 (20/26) and 32 (16/24).
  const fontSize = dimension === 'large' ? 22 : dimension === 'medium' ? 20 : 16;
  const iconSize = dimension === 'large' ? 24 : dimension === 'medium' ? 20 : 16;
  const btnRadius = buttonSizes[dimension] / 2;
  const grey = disabled || locked;
  const fg = grey
    ? colors.neutral[500]
    : primary
      ? '#fff'
      : danger
        ? figma.red[400]
        : colors.primary[600]; // Text/secondary

  if (design)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={disabled}
        aria-disabled={!!disabled}
        onPress={onPress}
        style={({ pressed }) => {
          return [
            S.button,
            {
              minHeight: buttonSizes[dimension],
              paddingHorizontal: dimension === 'large' ? 24 : 20,
              borderRadius: btnRadius,
              borderWidth: 0,
              // Inner shadow 0,-3 of the Figma buttons, drawn as a bottom edge.
              borderBottomWidth: textVariant ? 0 : pressed && !disabled ? 1 : 3,
              borderBottomColor: grey
                ? colors.neutral[500]
                : primary
                  ? (tint?.edge ?? colors.primary[600])
                  : colors.primary[600],
              backgroundColor: grey
                ? colors.neutral[200]
                : primary
                  ? pressed
                    ? (tint?.pressed ?? colors.primary[300])
                    : (tint?.fill ?? colors.primary[400])
                  : textVariant
                    ? 'transparent'
                    : soft
                      ? colors.primary[100]
                      : pressed
                        ? colors.primary[100]
                        : '#fff',
              transform: pressed && !disabled && !textVariant ? [{ translateY: 2 }] : undefined,
            },
            (outline || soft) &&
              !grey && {
                borderWidth: 1,
                // Figma "button 2": 1px Text/secondary outline, 2px more along the bottom.
                borderColor: danger ? figma.red[400] : colors.primary[600],
                borderBottomWidth: pressed ? 1 : 3,
                ...(danger ? { backgroundColor: figma.red[100] } : null),
              },
            style,
          ];
        }}
      >
        {icon && <Icon name={icon} size={iconSize} color={fg} />}
        <T
          size={fontSize}
          style={{
            color: fg,
            flexShrink: 1,
            textAlign: 'center',
            fontWeight: '700',
            ...(design
              ? {
                  fontFamily: 'SNPro_800ExtraBold',
                  lineHeight: dimension === 'large' ? 28 : dimension === 'medium' ? 26 : 24,
                  letterSpacing: dimension === 'large' ? 0.44 : 0,
                }
              : null),
          }}
        >
          {label}
        </T>
        {iconRight && <Icon name={iconRight} size={iconSize} color={fg} />}
      </Pressable>
    );

  const foreground = primary ? palette.white : palette.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      aria-disabled={!!disabled}
      onPress={onPress}
      style={({ pressed }) => [
        S.button,
        {
          minHeight: small ? 34 : 52,
          paddingHorizontal: 20,
          borderRadius: 7,
          backgroundColor: primary
            ? colors.primary[500]
            : textVariant
              ? 'transparent'
              : palette.white,
          borderColor: outline ? palette.line : 'transparent',
        },
        disabled && { opacity: 0.4 },
        pressed && !disabled && { opacity: 0.65 },
        style,
      ]}
    >
      {icon && <Icon name={icon} size={small ? 14 : 18} color={foreground} />}
      <T
        bold
        size={small ? 12 : 15}
        style={{ color: foreground, flexShrink: 1, textAlign: 'center' }}
      >
        {label}
      </T>
      {iconRight && <Icon name={iconRight} size={small ? 14 : 18} color={foreground} />}
    </Pressable>
  );
}
export function TextButton({
  label,
  onPress,
  muted,
}: {
  label: string;
  onPress: () => void;
  muted?: boolean;
}) {
  const design = useDesign();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={{ paddingVertical: 5 }}
    >
      <T
        bold
        muted={muted}
        style={
          design && !muted
            ? { color: colors.primary[400], textDecorationLine: 'underline' }
            : undefined
        }
      >
        {label}
      </T>
    </Pressable>
  );
}
export function IconButton({
  name,
  onPress,
  label,
  color,
  size,
}: {
  name: string;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
}) {
  const design = useDesign();
  const contextColor = useContext(IconColorContext);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={S.iconButton}
    >
      <Icon name={name} size={size ?? (design ? 28 : 20)} color={color ?? contextColor} />
    </Pressable>
  );
}
export function Header({
  title,
  right,
  onBack,
  hideBack,
  subtitle,
}: {
  title: string;
  right?: ReactNode;
  onBack?: () => void;
  hideBack?: boolean;
  subtitle?: string;
}) {
  const design = useDesign();
  const frame = useScreenFrame();
  // Long titles step down in size instead of being cut with "…".
  const titleSize = title.length > 30 ? 15 : title.length > 25 ? 17 : 20;
  // Figma Header: 48 high, 20 side padding, 28px icons, title Quicksand Bold 20/28 centred.
  // The "Skill" header (lessons) is 56 high with a left-aligned Bold 20/28 title.
  if (design)
    return (
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          height: subtitle ? 56 : 48,
          paddingHorizontal: 20,
          gap: 4,
          borderBottomWidth: frame.headerLine ? 1 : 0,
          borderBottomColor: colors.primary[200],
        }}
      >
        <IconColorContext.Provider value={colors.primary[800]}>
          <View style={{ width: 28 }}>
            {!hideBack && (
              <IconButton name="header-left" onPress={onBack ?? (() => back())} label="Quay lại" />
            )}
          </View>
          {subtitle ? (
            <View style={{ flex: 1, marginLeft: 4 }}>
              <T bold size={titleSize} numberOfLines={1} style={{ lineHeight: 28 }}>
                {title}
              </T>
            </View>
          ) : (
            <View style={{ flex: 1 }}>
              <T bold center size={titleSize} numberOfLines={1} style={{ lineHeight: 28 }}>
                {title}
              </T>
            </View>
          )}
          <View style={{ minWidth: 28, alignItems: 'flex-end' }}>{right}</View>
        </IconColorContext.Provider>
      </View>
    );
  return (
    <View style={S.header}>
      <Row style={{ flex: 1, gap: 12 }}>
        {!hideBack && (
          <IconButton name="chevron-left" onPress={onBack ?? (() => back())} label="Quay lại" />
        )}
        <View style={{ flex: 1 }}>
          {subtitle && (
            <T muted size={10}>
              {subtitle}
            </T>
          )}
          <T bold size={18} style={{ lineHeight: 25 }}>
            {title}
          </T>
        </View>
      </Row>
      {right}
    </View>
  );
}
const PAGE_SLIDE = 48;
/**
 * Slides a screen's content in while it fades up: a tab from the side of the pressed tab and, on
 * the web (phones have their own page transition), a new page from the right and the page one
 * goes back to from the left.
 */
function usePageSlide() {
  const navigation = useNavigation();
  const [from] = useState(() => (reducedMotion() ? 0 : peekSlide()));
  const [x] = useState(() => new Animated.Value(from * PAGE_SLIDE));
  useEffect(() => {
    const run = (side: number) => {
      x.setValue(side * PAGE_SLIDE);
      Animated.timing(x, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: Platform.OS !== 'web',
      }).start();
    };
    clearSlide();
    if (from) run(from);
    if (Platform.OS !== 'web') return;
    // A screen that gets the focus again was gone back to.
    let left = false;
    const offBlur = navigation.addListener('blur', () => {
      left = true;
    });
    const offFocus = navigation.addListener('focus', () => {
      if (left && !reducedMotion()) run(-1);
      left = false;
    });
    return () => {
      offBlur();
      offFocus();
    };
  }, [from, navigation, x]);
  if (Platform.OS !== 'web' && !from) return undefined;
  return {
    opacity: x.interpolate({
      inputRange: [-PAGE_SLIDE, 0, PAGE_SLIDE],
      outputRange: [0.2, 1, 0.2],
    }),
    transform: [{ translateX: x }],
  };
}
export function Screen({
  children,
  title,
  right,
  footer,
  tabs,
  onBack,
  hideBack,
  noPadding,
  scroll = true,
  subtitle,
}: PropsWithChildren<{
  title?: string;
  right?: ReactNode;
  footer?: ReactNode;
  tabs?: 'home' | 'skills' | 'classes' | 'profile';
  onBack?: () => void;
  hideBack?: boolean;
  noPadding?: boolean;
  scroll?: boolean;
  subtitle?: string;
}>) {
  const design = useDesign();
  const frame = useScreenFrame();
  const top = frame.top ?? (title ? 16 : 20);
  const slide = usePageSlide();
  return (
    <SafeAreaView
      style={[S.safe, design && { backgroundColor: frame.background }]}
      edges={['top', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Animated.View style={[{ flex: 1 }, slide]}>
          {title !== undefined && (
            <Header
              title={title}
              right={right}
              onBack={onBack}
              hideBack={hideBack}
              subtitle={subtitle}
            />
          )}
          {scroll ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={[
                S.content,
                design && { paddingTop: top, paddingBottom: 20 },
                noPadding && { padding: 0 },
              ]}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          ) : (
            <View
              style={[
                S.content,
                { flex: 1 },
                design && { paddingTop: top, paddingBottom: 20 },
                noPadding && { padding: 0 },
              ]}
            >
              {children}
            </View>
          )}
          {footer && (
            <SafeAreaView
              edges={tabs ? [] : ['bottom']}
              style={[S.footer, design && { backgroundColor: frame.background }]}
            >
              {footer}
            </SafeAreaView>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
      {tabs ? <BottomTabs active={tabs} /> : !footer && <SafeAreaView edges={['bottom']} />}
    </SafeAreaView>
  );
}
export function BottomTabs({ active }: { active: string }) {
  const design = useDesign();
  if (design)
    // Figma final Navigation Bar: white, radius 28, navi shadow 0 -2 4 #4388F0 @ 22%,
    // 32px side padding, three 64x64 items, 28px icons, Medium 14/18 labels
    // (Primary/700 active, Primary/500 otherwise). Profile opens from the home avatar.
    return (
      <SafeAreaView
        edges={['bottom']}
        style={{
          backgroundColor: '#fff',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          boxShadow: '0px -2px 4px 0px rgba(67,136,240,0.22)',
        }}
      >
        <Row between style={{ height: 64, paddingHorizontal: 32 }}>
          {(
            [
              ['home', 'Trang chủ', 'home'],
              ['skills', 'Kỹ năng', 'book'],
              ['classes', 'Lớp học', 'multi-user'],
            ] as const
          ).map(([id, label, icon]) => {
            const selected = active === id;
            const color = selected ? colors.primary[700] : colors.primary[500];
            return (
              <Pressable
                key={id}
                accessibilityRole="tab"
                accessibilityLabel={label}
                aria-selected={selected}
                onPress={() => switchTab(active, id)}
                style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name={icon} filled={selected} size={28} color={color} />
                {/* Wider than its 64 slot, as in Figma. */}
                <T center size={14} style={{ color, lineHeight: 18, width: 80, flexShrink: 0 }}>
                  {label}
                </T>
              </Pressable>
            );
          })}
        </Row>
      </SafeAreaView>
    );
  return (
    <SafeAreaView edges={['bottom']} style={S.tabBar}>
      <Row between>
        {(
          [
            ['home', 'Trang chủ', 'home'],
            ['skills', 'Kỹ năng', 'grid'],
            ['classes', 'Lớp học', 'users'],
            ['profile', 'Cá nhân', 'user'],
          ] as const
        ).map(([id, label, icon]) => (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={label}
            aria-selected={active === id}
            onPress={() => switchTab(active, id)}
            style={S.tabTouch}
          >
            <View style={[S.tabCircle, { backgroundColor: active === id ? '#080808' : '#888' }]}>
              <Icon name={icon} color="#fff" size={22} />
            </View>
          </Pressable>
        ))}
      </Row>
    </SafeAreaView>
  );
}
export function Section({
  title,
  action,
  onPress,
  size,
}: {
  title: string;
  action?: string;
  onPress?: () => void;
  /** Figma Button/B18 (18/24). */
  size?: 16 | 18;
}) {
  const design = useDesign();
  return (
    <Row between style={{ marginBottom: design ? 4 : 12 }}>
      <T bold size={design ? (size ?? 18) : 17} style={design ? { lineHeight: 24 } : undefined}>
        {title}
      </T>
      {action && onPress && (
        <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}>
          <T
            size={12}
            muted={!design}
            style={
              design
                ? { color: size === 16 ? colors.primary[400] : colors.primary[800] }
                : undefined
            }
          >
            {action}
          </T>
        </Pressable>
      )}
    </Row>
  );
}
export function Chips({
  options,
  value,
  onChange,
  small = false,
  large = false,
}: {
  /** Figma "Thông báo": Bold 16/24 labels. */
  large?: boolean;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  small?: boolean;
}) {
  const palette = usePalette();
  const design = useDesign();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={
        design ? { gap: 8, paddingBottom: 12 } : { gap: 6, paddingVertical: 3, paddingBottom: 14 }
      }
      style={{ flexGrow: 0 }}
    >
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="button"
          aria-selected={option === value}
          onPress={() => onChange(option)}
          style={[
            S.chip,
            {
              paddingHorizontal: design ? 16 : small ? 12 : 16,
              paddingVertical: design ? 4 : small ? 6 : 8,
              borderRadius: design ? 30 : 20,
              backgroundColor:
                option === value ? palette.strong : design ? themeColors.primaryLight : C.light,
            },
            design && option === value && figma.card2Shadow,
          ]}
        >
          <T
            size={design ? (large ? 16 : 14) : small ? 12 : 13}
            bold={design ? large : option === value}
            style={{
              // Figma "item": Note/Label Medium 14/22; inactive Text/secondary on Primary/100.
              lineHeight: design ? (large ? 24 : 22) : undefined,
              color: option === value ? palette.white : design ? colors.primary[600] : palette.ink,
            }}
          >
            {option}
          </T>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export function Segments({
  options,
  value,
  onChange,
  variant = 'pill',
  counts,
  spacing = 12,
}: {
  variant?: 'pill' | 'underline';
  /** Number badges beside the labels (Figma "Chờ duyệt"). */
  counts?: Partial<Record<string, number>>;
  /** Space under the underline tabs. */
  spacing?: number;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  const design = useDesign();
  const palette = usePalette();
  if (design && variant === 'underline')
    return (
      <Row
        style={{
          gap: 0,
          marginBottom: spacing,
          paddingTop: 8,
          alignItems: 'flex-end',
          borderBottomWidth: 1,
          borderBottomColor: colors.primary[200],
        }}
      >
        {options.map((option) => (
          <Pressable
            key={option}
            accessibilityRole="button"
            aria-selected={value === option}
            onPress={() => onChange(option)}
            style={{ flex: 1, alignItems: 'stretch', gap: 4 }}
          >
            <Row style={{ justifyContent: 'center', gap: 8 }}>
              <T
                size={14}
                style={{ lineHeight: 22, color: value === option ? palette.ink : palette.muted }}
              >
                {option}
              </T>
              {!!counts?.[option] && (
                <View
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: colors.primary[500],
                  }}
                >
                  <T bold size={12} style={{ lineHeight: 16, color: '#fff' }}>
                    {counts[option]}
                  </T>
                </View>
              )}
            </Row>
            <View
              style={{
                height: 1,
                borderRadius: 2,
                backgroundColor: value === option ? palette.ink : 'transparent',
              }}
            />
          </Pressable>
        ))}
      </Row>
    );
  // Figma Tab (ranking): #D0F0FF track, 4px padding, 32px r16 segments,
  // active #0075B5 with Note/Label white text, others Body/B14.
  return (
    <Row style={[S.segments, design && { backgroundColor: colors.primary[100], borderRadius: 20 }]}>
      {options.map((option) => (
        <Pressable
          key={option}
          accessibilityRole="button"
          aria-selected={value === option}
          onPress={() => onChange(option)}
          style={[
            S.segment,
            design && {
              height: 32,
              paddingVertical: 0,
              borderRadius: 16,
              justifyContent: 'center',
            },
            value === option && { backgroundColor: palette.strong },
          ]}
        >
          <T
            size={design ? 14 : 12}
            bold={design && value === option}
            style={{ color: value === option ? palette.white : palette.ink }}
          >
            {option}
          </T>
        </Pressable>
      ))}
    </Row>
  );
}
export function Progress({
  value,
  label,
  height,
  showValue,
}: {
  value: number;
  label?: string;
  height?: number;
  /** Small Figma progress: 4px bar with the percentage on its right. */
  showValue?: boolean;
}) {
  const palette = usePalette();
  const design = useDesign();
  const safe = Math.min(100, Math.max(0, value));
  const fill = useGrow(safe);
  const barHeight = height ?? (showValue ? 4 : 6);
  const bar = (
    <View
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={safe}
      style={{
        flex: showValue ? 1 : undefined,
        height: barHeight,
        borderRadius: 18,
        backgroundColor: design ? colors.primary[100] : '#e8e8e8',
        borderWidth: design ? 1 : 0,
        borderColor: colors.primary[600],
        overflow: 'hidden',
      }}
    >
      <Animated.View
        style={{
          height: '100%',
          width: fill.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }),
          backgroundColor: design ? colors.primary[500] : '#343434',
          borderRadius: 28,
        }}
      />
    </View>
  );
  if (showValue)
    return (
      <Row style={{ gap: 8, flex: 1 }}>
        {bar}
        {/* Figma Note/Label: Quicksand Medium 14/22, Primary/600. */}
        <T
          size={14}
          style={{
            color: design ? colors.primary[600] : palette.ink,
            lineHeight: 22,
          }}
        >
          {safe}%
        </T>
      </Row>
    );
  return (
    <View style={{ gap: design ? 0 : 6, flex: 1 }}>
      {label && (
        <Row between>
          <T size={design ? 14 : 11} muted={!design}>
            {label}
          </T>
          <T
            num={600}
            size={design ? 14 : 11}
            bold
            style={design ? { color: colors.primary[600] } : undefined}
          >
            {safe}%
          </T>
        </Row>
      )}
      {bar}
    </View>
  );
}
/**
 * Figma "Percent" (422:12774): a pill bar, Primary/100 with a 1px Border/medium outline and a
 * Primary/500 fill, with "70/100" in Bold 14/18 over its middle (white once the fill is under it).
 */
export function PercentBar({
  value,
  max = 100,
  height = 17,
  label = true,
}: {
  value: number;
  max?: number;
  height?: number;
  label?: boolean;
}) {
  const safe = Math.round(Math.min(max, Math.max(0, value)));
  const percent = (safe / max) * 100;
  // The label turns white once the growing fill is under it.
  const filled = useCountUp(percent);
  return (
    <View
      accessibilityRole="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={safe}
      style={{
        height,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.primary[600],
        backgroundColor: colors.primary[100],
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: `${filled}%`,
          borderRadius: 28,
          backgroundColor: colors.primary[500],
        }}
      />
      {label && (
        <T
          bold
          center
          size={14}
          style={{ lineHeight: 18, color: filled >= 50 ? '#fff' : colors.primary[600] }}
        >
          {safe}/{max}
        </T>
      )}
    </View>
  );
}
// Figma "chip" (Radius=4): 2/8 padding, Note/Chip Medium 10/16, colour by skill group.
const chipStyles: Record<string, { bg: string; color: string }> = {
  default: { bg: colors.primary[100], color: colors.primary[600] },
  focus: { bg: colors.primary[700], color: '#fff' },
  yellow: { bg: figma.yellow[100], color: figma.yellow[500] },
  green: { bg: figma.green[100], color: figma.green[500] },
  red: { bg: figma.red[100], color: figma.red[400] },
  purple: { bg: figma.purple[100], color: figma.purple[500] },
  disable: { bg: colors.neutral[200], color: colors.neutral[500] },
};
export function chipTone(text: string) {
  const t = text.toLowerCase();
  // Figma final chip colours: An toàn red, Tự lập yellow, Sức khoẻ blue, Xã hội purple.
  if (/an toàn/.test(t)) return 'red';
  if (/tự lập/.test(t)) return 'yellow';
  if (/hoàn thành|đã tham gia|mở khóa/.test(t) && !/chưa/.test(t)) return 'green';
  if (/sức khỏe|sức khoẻ/.test(t)) return 'default';
  if (/xã hội/.test(t)) return 'purple';
  return 'default';
}
export function Badge({
  children,
  dark,
  tone,
  size = 'chip',
  pill,
  width,
}: PropsWithChildren<{
  dark?: boolean;
  tone?: keyof typeof chipStyles;
  /** Figma text style: Note/Chip 10/16, Note/Caption Light 12/15 or Note/Label 14/22. */
  size?: 'chip' | 'caption' | 'label';
  /** Fully rounded (Figma chip Radius=10). */
  pill?: boolean;
  /** Fixed width, the text centred (status chips in lists). */
  width?: number;
}>) {
  const design = useDesign();
  const palette = usePalette();
  const text = typeof children === 'string' ? children : '';
  if (design) {
    const c = chipStyles[dark ? 'focus' : (tone ?? chipTone(text))];
    return (
      <View
        style={{
          height: 20,
          width,
          paddingHorizontal: width ? 4 : 8,
          borderRadius: pill ? 10 : 4,
          backgroundColor: c.bg,
          alignSelf: width ? undefined : 'flex-start',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <T
          size={size === 'label' ? 14 : size === 'caption' ? 12 : 10}
          numberOfLines={1}
          style={{
            color: c.color,
            fontWeight: size === 'caption' ? '300' : '500',
            lineHeight: size === 'label' ? 22 : size === 'caption' ? 15 : 16,
          }}
        >
          {children}
        </T>
      </View>
    );
  }
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 3.5,
        borderRadius: 6,
        backgroundColor: dark ? palette.strong : '#eee',
        alignSelf: 'flex-start',
      }}
    >
      <T size={12} bold style={{ color: dark ? '#fff' : '#777' }}>
        {children}
      </T>
    </View>
  );
}
export function Placeholder({
  label = 'IMAGE',
  height = 200,
  icon,
  dashed,
  style,
}: {
  label?: string;
  height?: number;
  icon?: string;
  dashed?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const design = useDesign();
  const palette = usePalette();
  return (
    <View
      style={[
        S.placeholder,
        {
          minHeight: height,
          backgroundColor: design ? palette.fill : dashed ? '#fafafa' : C.fill,
          borderWidth: !design && dashed ? 1 : 0,
          borderColor: '#aaa',
          borderStyle: dashed ? 'dashed' : 'solid',
        },
        style,
      ]}
    >
      {icon && !design && (
        <View style={S.placeholderIcon}>
          <Icon name={icon} size={30} color="#777" />
        </View>
      )}
      {(!design || label === 'IMAGE') && (
        <T size={dashed ? 10 : 13} muted={dashed}>
          {label}
        </T>
      )}
    </View>
  );
}
export function Avatar({ name, size = 42 }: { name?: string; size?: number }) {
  const design = useDesign();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: design ? colors.primary[200] : '#e6e6e6',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {design && !name ? (
        // Figma "Avatar" (1147:6126): bear face on Primary/200.
        <Image
          source={require('../../assets/figma/avatar.png')}
          style={{ width: size, height: size }}
        />
      ) : name ? (
        <T size={size / 4} muted bold>
          {name
            .split(' ')
            .map((x) => x[0])
            .slice(-2)
            .join('')}
        </T>
      ) : (
        <Icon name="user" size={size * 0.5} color={design ? colors.primary[500] : '#888'} />
      )}
    </View>
  );
}
export function Field({
  label,
  required,
  iconLeft,
  iconRight,
  clearable,
  onClear,
  error,
  caption,
  onInfoPress,
  spacing,
  tone,
  secureTextEntry,
  style,
  value,
  onChangeText,
  ...props
}: TextInputProps & {
  /** "auth": the updated Figma palette of the "Đăng nhập/Đăng ký" frames. */
  tone?: 'auth';
  /** Space under the field (default 12 in design mode). */
  spacing?: number;
  label?: string;
  required?: boolean;
  iconLeft?: string;
  iconRight?: string;
  clearable?: boolean;
  onClear?: () => void;
  error?: string;
  caption?: string;
  onInfoPress?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const design = useDesign();
  const fontFamily = useDesignFont();
  const palette = usePalette();
  const hasError = !!error;
  const showClear = clearable && !!value && !props.editable === false;

  return (
    <View
      style={{
        gap: tone ? 4 : design ? 0 : 6,
        marginBottom: spacing ?? (design ? 12 : 16),
      }}
    >
      {label && (
        <Row style={{ gap: 4 }}>
          <T
            size={tone ? (props.multiline ? 16 : 18) : design ? 14 : 13}
            bold={!design || !!tone}
            style={
              hasError
                ? { color: design ? figma.red[400] : themeColors.errorRed }
                : design
                  ? // Figma Input-Text labels: Quicksand Bold 18/24 (Text area: 16/24), Text/primary.
                    tone
                    ? { lineHeight: 24, color: authColors.text }
                    : { lineHeight: 22 }
                  : undefined
            }
          >
            {label}
          </T>
          {required && (
            <T
              size={tone ? 16 : design ? 14 : 13}
              bold
              style={{
                color: tone ? authColors.required : design ? figma.red[400] : themeColors.errorRed,
                ...(tone ? { lineHeight: 24 } : null),
              }}
            >
              *
            </T>
          )}
        </Row>
      )}
      <Row
        style={[
          S.inputWrap,
          design && props.multiline && { alignItems: 'flex-start' },
          // Figma Input-Text: 48 high, 1.5px #96DFFF, radius 8, white. State=Typing (184:2635)
          // keeps the white fill and the #96DFFF outline and adds the "card 2" shadow
          // (0 2 8 -4, Text/caption).
          design && {
            minHeight: 48,
            borderWidth: 1.5,
            borderColor: hasError
              ? figma.red[400]
              : focused
                ? colors.primary[200]
                : tone
                  ? authColors.border
                  : colors.primary[200],
            borderRadius: 8,
            backgroundColor: '#FFFFFF',
            ...(focused ? { boxShadow: '0px 2px 8px -4px rgba(0,48,78,0.7)' } : null),
            paddingHorizontal: 12,
            gap: 10,
          },
        ]}
      >
        {iconLeft && (
          <View style={design ? undefined : { paddingLeft: 12, paddingRight: 4 }}>
            <Icon
              name={iconLeft}
              size={design ? 24 : 18}
              color={hasError ? figma.red[400] : design ? colors.primary[400] : colors.neutral[400]}
            />
          </View>
        )}
        <TextInput
          accessibilityLabel={label ?? props.placeholder}
          placeholderTextColor={design ? authColors.placeholder : colors.neutral[400]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry && !visible}
          {...props}
          // After the spread, so a caller's onFocus/onBlur cannot drop the typing state.
          onFocus={(event) => {
            setFocused(true);
            props.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            props.onBlur?.(event);
          }}
          style={[
            S.input,
            design && {
              // The box shows the typing state; no browser focus ring inside it (a solid,
              // zero-width, transparent outline replaces the browser's own "auto" ring).
              outlineStyle: 'solid',
              outlineWidth: 0,
              outlineColor: 'transparent',
              fontFamily,
              // Figma Input-Text value: Body/B16, in text areas too.
              fontSize: tone ? 16 : 14,
              color: palette.ink,
              paddingHorizontal: 0,
              paddingVertical: 12,
              minHeight: 45,
            },
            props.multiline && { minHeight: design ? 117 : 86, textAlignVertical: 'top' },
            style,
          ]}
        />
        {showClear && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xóa nội dung"
            hitSlop={8}
            onPress={() => {
              onChangeText?.('');
              onClear?.();
            }}
            style={{ padding: 8 }}
          >
            <Icon name="x" size={16} color={colors.neutral[400]} />
          </Pressable>
        )}
        {secureTextEntry && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onPress={() => setVisible(!visible)}
            style={{ padding: 10 }}
          >
            <Icon
              name={visible ? 'eye-off' : 'eye'}
              size={design ? 24 : 18}
              color={design ? (tone ? authColors.icon : colors.primary[400]) : '#888'}
            />
          </Pressable>
        )}
        {iconRight && !secureTextEntry && (
          <View style={{ paddingRight: 12, paddingLeft: 4 }}>
            <Icon name={iconRight} size={18} color={colors.neutral[400]} />
          </View>
        )}
        {onInfoPress && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Thông tin"
            hitSlop={8}
            onPress={onInfoPress}
            style={{ padding: 8, paddingRight: 12 }}
          >
            <Icon name="info" size={16} color={colors.neutral[400]} />
          </Pressable>
        )}
      </Row>
      {hasError ? (
        <T
          size={11}
          num={design ? 500 : undefined}
          style={{ color: design ? figma.red[400] : themeColors.errorRed, marginTop: 2 }}
        >
          {error}
        </T>
      ) : caption ? (
        <T muted={!design} num={design ? 500 : undefined} size={11} style={{ marginTop: 2 }}>
          {caption}
        </T>
      ) : null}
    </View>
  );
}

export function Checkbox({
  label,
  caption,
  checked,
  onChange,
  disabled,
  accessibilityLabel,
}: {
  label?: string;
  caption?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const palette = usePalette();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      aria-checked={checked}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      hitSlop={8}
      style={{ minHeight: 24, justifyContent: 'center', opacity: disabled ? 0.5 : 1 }}
    >
      <Row style={{ gap: 8, alignItems: caption ? 'flex-start' : 'center' }}>
        <View
          style={{
            width: 17,
            height: 17,
            borderRadius: 3.3,
            borderWidth: 1,
            borderColor: checked ? palette.strong : palette.strong,
            backgroundColor: checked ? palette.strong : 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: caption ? 2 : 0,
          }}
        >
          {checked && <Feather name="check" size={12} color="#fff" />}
        </View>
        {(!!label || !!caption) && (
          <View style={{ flex: 1 }}>
            {!!label && (
              <T size={12} style={{ color: palette.ink }}>
                {label}
              </T>
            )}
            {!!caption && (
              <T size={10} muted>
                {caption}
              </T>
            )}
          </View>
        )}
      </Row>
    </Pressable>
  );
}

export function SearchField({
  value,
  onChangeText,
  label = 'Tìm kiếm',
  placeholder = label,
  clearable = true,
  spacing = 12,
}: {
  /** Space under the field. */
  spacing?: number;
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  placeholder?: string;
  clearable?: boolean;
}) {
  const palette = usePalette();
  const fontFamily = useDesignFont();
  return (
    <Row
      // Figma Search: 40 high, 1.5px Border/medium outline, fully rounded, 20px icon.
      style={{
        height: 40,
        paddingHorizontal: 12,
        borderWidth: 1.5,
        borderColor: colors.primary[600],
        borderRadius: 60,
        gap: 8,
        marginBottom: spacing,
      }}
    >
      <Icon name="search" size={20} color={colors.primary[800]} />
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="none"
        returnKeyType="search"
        placeholderTextColor="rgba(0,88,144,0.5)"
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: 14,
          fontFamily,
          color: palette.ink,
          padding: 0,
          height: 38,
          // No browser focus ring (a black box) around the text while typing.
          outlineStyle: 'solid',
          outlineWidth: 0,
          outlineColor: 'transparent',
        }}
      />
      {clearable && !!value && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Xóa tìm kiếm"
          hitSlop={8}
          onPress={() => onChangeText('')}
        >
          <Icon name="x" size={16} color={colors.neutral[400]} />
        </Pressable>
      )}
    </Row>
  );
}

export function MenuRow({
  icon,
  label,
  detail,
  onPress,
  danger,
  children,
}: PropsWithChildren<{
  icon?: string;
  label: string;
  detail?: string;
  onPress?: () => void;
  /** Red "Đăng xuất" row. */
  danger?: boolean;
}>) {
  const design = useDesign();
  const red = figma.red[400];
  // Figma final settings Row: white card (radius 8, "card 2" shadow), padding 8, gap 8,
  // 24px filled icon in a 32px slot, Medium 16/24 label, 12/18 caption value, 20px chevron.
  const content = design ? (
    <Row
      style={{
        minHeight: 48,
        paddingVertical: 8,
        // Rows without an icon (Row_toggle, class info rows): 16 side padding, "card" shadow.
        paddingHorizontal: icon ? 8 : 16,
        gap: 8,
        borderRadius: 8,
        backgroundColor: '#fff',
        ...(icon ? figma.card2Shadow : figma.cardShadow),
      }}
    >
      {icon && (
        <View style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} filled={!danger} size={24} color={danger ? red : colors.primary[700]} />
        </View>
      )}
      <T
        size={16}
        style={[
          { flex: 1, lineHeight: 24, fontWeight: '500', color: colors.primary[800] },
          danger && { color: red },
        ]}
      >
        {label}
      </T>
      {detail && (
        <T
          size={14}
          numberOfLines={1}
          style={{ opacity: 0.8, maxWidth: 180, lineHeight: 18, marginRight: -6 }}
        >
          {detail}
        </T>
      )}
      {children ??
        (onPress && (
          <Icon name="chevron-right" size={20} color={danger ? red : colors.primary[800]} />
        ))}
    </Row>
  ) : (
    <Row style={{ minHeight: 50, paddingVertical: 10 }}>
      {icon && <Icon name={icon} size={19} color="#888" />}
      <T style={{ flex: 1 }}>{label}</T>
      {detail && (
        <T muted size={12}>
          {detail}
        </T>
      )}
      {children ?? (onPress && <Icon name="chevron-right" size={17} color="#999" />)}
    </Row>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      {content}
    </Pressable>
  ) : (
    <View>{content}</View>
  );
}
export function MenuGroup({
  children,
  title,
  danger,
}: PropsWithChildren<{ title?: string; danger?: boolean }>) {
  const palette = usePalette();
  const design = useDesign();
  const line = design ? (danger ? figma.red[200] : colors.primary[200]) : palette.line;
  // Figma final "Settings card": rows are separate white cards 4px apart; the logout card
  // is #FFE1E0 outlined in #FFBCBC.
  const group = design ? (
    <View
      style={[
        { gap: 4, borderRadius: 8 },
        danger && {
          borderWidth: 1,
          borderColor: line,
          backgroundColor: figma.red[100],
          overflow: 'hidden',
        },
      ]}
    >
      {children}
    </View>
  ) : (
    <View
      style={{
        borderWidth: 1,
        borderColor: line,
        backgroundColor: palette.light,
        borderRadius: radius.card,
        overflow: 'hidden',
      }}
    >
      {Children.toArray(children).map((child, index, list) => (
        <View
          key={index}
          style={{
            borderBottomWidth: index < list.length - 1 ? 1 : 0,
            borderBottomColor: line,
          }}
        >
          {child}
        </View>
      ))}
    </View>
  );
  if (!title) return group;
  return (
    <View style={{ gap: 4 }}>
      <T bold={design} size={design ? 18 : 14} style={{ lineHeight: design ? 24 : 22 }}>
        {title}
      </T>
      {group}
    </View>
  );
}
/** Figma Toggle: 44×24, 20px track (#0075B5 on, #ADAFB1 off), 24px #FFFFFF knob, 2px ring. */
export function Toggle({
  value,
  onValueChange,
  label,
}: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
}) {
  const track = value ? colors.primary[700] : colors.primary[200];
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={value}
      onPress={() => onValueChange(!value)}
      hitSlop={8}
      style={{ width: 44, height: 24, justifyContent: 'center' }}
    >
      <View style={{ height: 20, borderRadius: 11, backgroundColor: track }} />
      <View
        style={{
          position: 'absolute',
          left: value ? 20 : 0,
          width: 24,
          height: 24,
          borderRadius: 12,
          backgroundColor: colors.primary[50],
          borderWidth: 2,
          borderColor: track,
          shadowColor: '#000',
          shadowOffset: { width: -0.5, height: 0 },
          shadowOpacity: 0.3,
          shadowRadius: 1,
        }}
      />
    </Pressable>
  );
}
// Figma "stat_box": #FFFFFF, 1px #96DFFF, radius 24, padding 8/0, Bold 20/28 + Medium 14/18 label.
export function StatBox({
  value,
  label,
  onPress,
}: {
  value: string | number;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${label}: ${value}`}
      disabled={!onPress}
      onPress={onPress}
      style={{
        flex: 1,
        alignItems: 'center',
        gap: 4,
        paddingVertical: 7,
        backgroundColor: colors.neutral[50],
        borderWidth: 1,
        borderColor: colors.primary[200],
        borderRadius: 24,
      }}
    >
      <T bold size={20}>
        {value}
      </T>
      <T center size={14} numberOfLines={1}>
        {label}
      </T>
    </Pressable>
  );
}
export function Stats({
  data,
}: {
  data: { value: string; label: string; onPress?: () => void }[];
}) {
  const design = useDesign();
  if (design)
    return (
      <Row style={{ gap: 8 }}>
        {data.map((item) => (
          <StatBox key={item.label} {...item} />
        ))}
      </Row>
    );
  return (
    <Row style={{ gap: 8 }}>
      {data.map((item) => (
        <Card
          key={item.label}
          style={{ flex: 1, padding: 12, alignItems: 'center', gap: 4, borderRadius: 7 }}
          onPress={item.onPress}
        >
          <T bold size={21}>
            {item.value}
          </T>
          <T size={10} muted center>
            {item.label}
          </T>
        </Card>
      ))}
    </Row>
  );
}

export function StatsRow({
  completed = 12,
  inProgress = 3,
  notStarted = 5,
  onPressItem,
  style,
}: {
  completed?: number | string;
  inProgress?: number | string;
  notStarted?: number | string;
  onPressItem?: (status: 'completed' | 'inProgress' | 'notStarted') => void;
  style?: StyleProp<ViewStyle>;
}) {
  const items = [
    { key: 'completed' as const, label: 'Hoàn thành', value: completed },
    { key: 'inProgress' as const, label: 'Đang làm', value: inProgress },
    { key: 'notStarted' as const, label: 'Chưa bắt đầu', value: notStarted },
  ];
  return (
    <Row style={[{ gap: 8 }, style]}>
      {items.map((item) => (
        <StatBox
          key={item.key}
          value={item.value}
          label={item.label}
          onPress={onPressItem ? () => onPressItem(item.key) : undefined}
        />
      ))}
    </Row>
  );
}

export function TabSegments({
  options = ['Tuần này', 'Tháng này', 'Tất cả'],
  value,
  onChange,
  style,
}: {
  options?: readonly string[];
  value: string;
  onChange: (option: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Row
      style={[
        {
          // Figma Tab (1002:6008): 40 high #D0F0FF track, r20; the active segment fills it.
          backgroundColor: colors.primary[100],
          borderRadius: 20,
          gap: 4,
          marginBottom: 16,
        },
        style,
      ]}
    >
      {options.map((option) => {
        const isSelected = value === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            aria-selected={isSelected}
            accessibilityLabel={option}
            onPress={() => onChange(option)}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 20,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: isSelected ? colors.primary[800] : 'transparent',
            }}
          >
            <T
              bold={isSelected}
              size={16}
              style={{ lineHeight: 24, color: isSelected ? '#fff' : colors.primary[800] }}
            >
              {option}
            </T>
          </Pressable>
        );
      })}
    </Row>
  );
}

export function NotificationBanner({
  type = 'info',
  title,
  text,
  icon,
  onDismiss,
  style,
}: {
  type?: 'info' | 'success' | 'warning' | 'error';
  title: string;
  text?: string;
  icon?: string;
  onDismiss?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const configs = {
    info: {
      bg: '#D0F0FF',
      border: '#64CEFC',
      text: '#0075B5',
      defaultIcon: 'info',
    },
    success: {
      bg: '#E0FDC1',
      border: '#A0E066',
      text: '#2E6007',
      defaultIcon: 'check-circle',
    },
    warning: {
      bg: '#FBE3B7',
      border: '#E6B65C',
      text: '#8A5300',
      defaultIcon: 'alert-triangle',
    },
    error: {
      bg: '#FFECEB',
      border: '#FFA39E',
      text: '#C5221F',
      defaultIcon: 'alert-circle',
    },
  };

  const config = configs[type];
  const iconName = icon ?? config.defaultIcon;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: config.bg,
          borderWidth: 1,
          borderColor: config.border,
          borderRadius: 12,
          padding: 12,
          gap: 10,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 2,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: '#fff',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Icon name={iconName} size={18} color={config.text} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T bold size={13} style={{ color: config.text }}>
          {title}
        </T>
        {text && (
          <T size={11} style={{ color: config.text, opacity: 0.9 }}>
            {text}
          </T>
        )}
      </View>
      {onDismiss && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng thông báo"
          hitSlop={8}
          onPress={onDismiss}
          style={{ padding: 4 }}
        >
          <Icon name="x" size={16} color={config.text} />
        </Pressable>
      )}
    </View>
  );
}
export function Empty({
  title,
  description,
  icon = 'inbox',
}: {
  title: string;
  description?: string;
  icon?: string;
}) {
  const palette = usePalette();
  const design = useDesign();
  // Figma empty state (1002:4831): 64px Primary/200 circle with a 28px icon, SemiBold 18/26
  // title, Medium 14/18 muted text.
  if (design)
    return (
      <View
        style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 46, gap: 20 }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: colors.primary[200],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name={icon} size={28} color={figma.muted} />
        </View>
        <View style={{ gap: 10 }}>
          <T center size={18} style={{ fontWeight: '600' }}>
            {title}
          </T>
          {description && (
            <T center size={14} style={{ color: figma.muted }}>
              {description}
            </T>
          )}
        </View>
      </View>
    );
  return (
    <View style={{ alignItems: 'center', paddingVertical: 46, gap: 12 }}>
      <View style={{ padding: 18, borderRadius: 50, backgroundColor: palette.fill }}>
        <Icon name={icon} size={28} color="#aaa" />
      </View>
      <T bold center>
        {title}
      </T>
      {description && (
        <T muted center size={12}>
          {description}
        </T>
      )}
    </View>
  );
}
export function Dialog({
  visible,
  title,
  description,
  centered,
  image,
  children,
  onClose,
}: PropsWithChildren<{
  /** Centres the description under the title. */
  centered?: boolean;
  visible: boolean;
  title: string;
  description?: string;
  /** Artwork shown above the title (Figma dialog "Image"). */
  image?: ReactNode;
  onClose: () => void;
}>) {
  const design = useDesign();
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={[S.overlay, design && { backgroundColor: 'rgba(33,33,33,0.75)' }]}>
        <Pressable
          accessibilityLabel="Đóng hộp thoại"
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          accessibilityViewIsModal
          style={[
            S.dialog,
            // Figma dialog Card: #FFFFFF, "card" shadow, radius 16, padding 20, gap 12, 320 wide.
            design && {
              padding: 20,
              gap: 12,
              borderRadius: 16,
              backgroundColor: colors.neutral[50],
              maxWidth: 320,
              ...figma.cardShadow,
            },
          ]}
        >
          {image}
          <View style={{ gap: design ? 4 : 14 }}>
            {!!title && (
              <T
                bold={!design}
                size={18}
                center={design}
                style={design ? { fontWeight: '600' } : undefined}
              >
                {title}
              </T>
            )}
            {description && (
              <T
                muted={!design}
                size={design ? 14 : 13}
                center={centered}
                style={design ? { color: figma.muted } : undefined}
              >
                {description}
              </T>
            )}
          </View>
          <ButtonSizeContext.Provider value="medium">{children}</ButtonSizeContext.Provider>
        </View>
      </View>
    </Modal>
  );
}
export function Notice({
  title,
  description,
  visible,
  onClose,
}: {
  title: string;
  description: string;
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Dialog visible={visible} title={title} description={description} onClose={onClose}>
      <Button label="Đã hiểu" onPress={onClose} />
    </Dialog>
  );
}
export function Radio({
  label,
  selected,
  onPress,
  description,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  description?: string;
  disabled?: boolean;
}) {
  const palette = usePalette();
  const design = useDesign();
  // Figma "Radius - text": 24px radio (18px ring, 1.5 #0075B5), Medium 14/18 label, 10/15 note.
  const ring = design ? colors.primary[600] : selected ? themeColors.primary : palette.ink;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={selected}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={onPress}
      style={{ paddingVertical: design ? 0 : 8, opacity: disabled ? 0.5 : 1 }}
    >
      <Row style={{ alignItems: 'center', gap: design ? 8 : 10 }}>
        <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: design ? 18 : 20,
              height: design ? 18 : 20,
              borderRadius: 10,
              borderWidth: design ? 1.5 : selected ? 2 : 1,
              borderColor: ring,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {selected && (
              <View
                style={{
                  width: design ? 9 : 10,
                  height: design ? 9 : 10,
                  borderRadius: 5,
                  backgroundColor: design ? colors.primary[600] : themeColors.primary,
                }}
              />
            )}
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <T size={design ? 14 : 13} bold={!design && selected} style={{ color: palette.ink }}>
            {label}
          </T>
          {description && (
            <T
              size={design ? 10 : 11}
              muted={!design}
              style={
                design ? { color: figma.muted, lineHeight: 15, marginTop: -4 } : { marginTop: 2 }
              }
            >
              {description}
            </T>
          )}
        </View>
      </Row>
    </Pressable>
  );
}
export function MascotArt({ size = 210 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 220 220" accessibilityLabel="Ngôi sao cô đơn">
      <Path
        d="M99 30 Q110 9 122 32 L145 77 L194 82 Q216 85 201 102 L166 135 L174 183 Q178 204 157 196 L111 174 L67 196 Q46 207 51 183 L59 136 L24 105 Q6 86 31 82 L78 78 Z"
        fill="#fff"
        stroke="#171717"
        strokeWidth="3"
      />
      <Path
        d="M89 186 L87 211 Q104 217 110 208 L111 177 M121 181 L126 211 Q143 216 145 207 L140 186"
        fill="#fff"
        stroke="#171717"
        strokeWidth="3"
      />
      <Circle cx="91" cy="118" r="5" fill="#111" />
      <Circle cx="132" cy="118" r="5" fill="#111" />
      <Path
        d="M103 127 Q109 139 115 128 Q120 137 126 126"
        fill="none"
        stroke="#111"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Circle cx="81" cy="135" r="9" fill="#fff" stroke="#333" strokeWidth="2" />
      <Circle cx="141" cy="135" r="9" fill="#fff" stroke="#333" strokeWidth="2" />
      <Path d="M114 36 L119 43" stroke="#222" strokeWidth="3" strokeLinecap="round" />
    </Svg>
  );
}
export const S = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingTop: 14, paddingBottom: 28, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  card: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#fff',
  },
  button: {
    borderWidth: 1,
    borderRadius: 7,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    minHeight: 58,
    paddingVertical: 10,
  },
  iconButton: { minWidth: 28, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: '#fff',
    gap: 10,
  },
  tabBar: { backgroundColor: '#d9d9d9', paddingHorizontal: 8, paddingTop: 8, paddingBottom: 6 },
  tabTouch: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  tabCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: { borderRadius: 24 },
  segments: { backgroundColor: '#f0f0f0', padding: 4, borderRadius: 24, gap: 4, marginBottom: 18 },
  segment: { flex: 1, borderRadius: 20, paddingVertical: 9, alignItems: 'center' },
  placeholder: {
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  placeholderIcon: { padding: 12, borderRadius: 40, borderWidth: 1, borderColor: '#aaa' },
  inputWrap: {
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 7,
    minHeight: 50,
    gap: 0,
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: C.ink,
    minHeight: 48,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.36)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    padding: 22,
    gap: 14,
    borderRadius: 14,
    backgroundColor: '#fff',
    width: '100%',
    maxWidth: 350,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  divider: { height: 1, backgroundColor: '#ededed', marginVertical: 12 },
});
