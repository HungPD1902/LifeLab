import { useEffect, useState } from 'react';
import { Animated, Image, Pressable, useWindowDimensions, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Field, Gap, Icon, Notice, Row, Screen, T } from '../components/ui';
import { OtpField } from '../components/brand';
import { go } from '../navigation';
import type { ScreenId } from '../data/screens';
import { useDemo } from '../state/demo';
import { DEMO_ACCOUNT, DEMO_OTP } from '../data/demo-account';
import Svg, { Circle, Path } from 'react-native-svg';
import { skillGroups } from '../components/content';
import { MascotGrid, mascotOrder } from '../components/mascot-grid';
import { authColors, colors, themeColors } from '../design-system/tokens';
import { SPLASH_MS, SplashLogo } from '../components/splash-logo';
import { ease, reducedMotion, track, useTimeline, type Keyframe } from '../components/motion';

export function SplashScreen() {
  // Figma "Khởi động" (1048:9320): the 3 s logo reveal plays once, then after 3 s the
  // prototype dissolves to Onboarding 1.
  useEffect(() => {
    const timer = setTimeout(() => go('onboarding-1', {}, true), Math.max(3000, SPLASH_MS));
    return () => clearTimeout(timer);
  }, []);
  // Figma Bgr/surface fills the frame; the growing star must not spill out of it.
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        backgroundColor: themeColors.background,
      }}
    >
      <View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bắt đầu LifeLab"
          onPress={() => go('onboarding-1', {}, true)}
        >
          <SplashLogo />
        </Pressable>
      </View>
      <OnboardingPreload />
    </View>
  );
}

// Updated Figma Button/Primary of the "Đăng nhập/Đăng ký" frames.
const authButton = {
  fill: authColors.button,
  pressed: authColors.buttonPressed,
  edge: authColors.buttonEdge,
};

// Figma "Đăng ký thành công": a lighter Button/Primary, #8DCCF6 with the #0075B5 inner shadow.
const successButton = {
  fill: '#8DCCF6',
  pressed: authColors.buttonPressed,
  edge: authColors.buttonEdge,
};
// The art frame of "Đăng ký thành công" (379.305×310 at 5.35, 231) and the tick drawn over its
// green ball, moved from the frame's coordinates into the art's.
const SUCCESS_ART = { width: 379.305, height: 310, ratio: 379.305 / 310 };
const SUCCESS_TICK =
  'M204.161 239.451C203.588 239.132 202.957 238.929 202.305 238.854C201.654 238.78 200.993 238.834 200.363 239.014C199.732 239.194 199.143 239.497 198.629 239.905C198.115 240.313 197.687 240.818 197.368 241.391L188.095 258.08L182.788 252.772C182.327 252.295 181.776 251.915 181.166 251.653C180.557 251.391 179.901 251.253 179.238 251.248C178.575 251.242 177.917 251.368 177.303 251.619C176.69 251.871 176.132 252.241 175.663 252.71C175.194 253.179 174.823 253.737 174.572 254.351C174.321 254.965 174.194 255.623 174.2 256.286C174.206 256.949 174.344 257.604 174.605 258.214C174.867 258.823 175.248 259.374 175.725 259.835L185.715 269.825C186.659 270.772 187.932 271.291 189.246 271.291L189.938 271.241C190.704 271.134 191.434 270.851 192.071 270.414C192.709 269.976 193.236 269.397 193.612 268.721L206.099 246.244C206.418 245.671 206.621 245.04 206.696 244.389C206.771 243.737 206.717 243.077 206.537 242.446C206.357 241.815 206.055 241.226 205.647 240.712C205.239 240.198 204.734 239.77 204.161 239.451Z';

// Figma Agreement links: Quicksand 12/18, Text/secondary, underlined.
const agreementLink = {
  lineHeight: 18,
  color: authColors.link,
  textDecorationLine: 'underline',
} as const;

// Figma "02 · Tài khoản" headers: blue lettering in a yellow orbit with a star, 350×82.
const authTitles = {
  login: require('../../assets/figma/auth-login-title.png'),
  register: require('../../assets/figma/auth-register-title.png'),
  verify: require('../../assets/figma/auth-verify-title.png'),
};
function AuthHeading({ title, kind }: { title: string; kind: keyof typeof authTitles }) {
  return (
    <Image
      source={authTitles[kind]}
      accessibilityRole="header"
      accessibilityLabel={title}
      resizeMode="contain"
      style={{ width: '100%', height: 82 }}
    />
  );
}
// Figma "01 · Onboard" (1048:9319): each step stacks lettering, a two-line caption and art.
// Positions are Figma's, measured from 80pt into the content (just above the lettering).
const onboardingSteps = [
  {
    title: 'Học tập kỹ năng sống',
    caption: ['Trang bị các kỹ năng cơ bản', 'qua bốn chủ đề chính'],
    lettering: {
      source: require('../../assets/figma/onb-title-1.png'),
      left: 6,
      top: 5,
      width: 344,
      height: 132,
    },
    art: {
      source: require('../../assets/figma/onb1.png'),
      left: 0,
      top: 188,
      width: 350,
      height: 332.5,
    },
  },
  {
    title: 'Học qua trò chơi',
    caption: ['Khám phá kiến thức', 'bằng những trò chơi thú vị!'],
    lettering: {
      source: require('../../assets/figma/onb-title-2.png'),
      left: -19,
      top: 4,
      width: 388,
      height: 143,
    },
    art: {
      source: require('../../assets/figma/onb2.png'),
      left: 0,
      top: 199,
      width: 350,
      height: 330.4,
    },
  },
  {
    title: 'Học cùng bạn bè',
    caption: ['Cùng bạn bè tham gia lớp học,', 'khám phá kiến thức mới'],
    lettering: {
      source: require('../../assets/figma/onb-title-3.png'),
      left: -35,
      top: 3,
      width: 420,
      height: 132,
    },
    art: {
      source: require('../../assets/figma/onb3.png'),
      left: -10,
      top: 208,
      width: 370,
      height: 319.4,
    },
  },
];
const ONBOARDING_STAGE = { width: 350, height: 530 };

// Figma motion of "01 · Onboard": each screen plays a 2 s timeline once its pictures have loaded.
// The lettering, caption and every part of the art start on the same frame (Figma staggers them,
// which left the pictures trailing the text).
const ONB_MS = 2000;
const onbAt = (percent: number) => (ONB_MS * percent) / 100;
/** Fade in, then 0.85 → 1.05 → 1 (Figma's "pop"), starting at `start`% of the timeline. */
function popIn(
  clock: Animated.Value,
  start: number,
  { fade = 5.5, peak = 12.75, end = 24.25, from = 0.85, over = 1.05 } = {},
) {
  return {
    opacity: track(clock, [
      [onbAt(start), 0, ease.out],
      [onbAt(start + fade), 1],
    ]),
    scale: track(clock, [
      [onbAt(start), from, ease.out],
      [onbAt(start + peak), over, ease.inOut],
      [onbAt(start + end), 1],
    ]),
  };
}
type Placed = { left: number; top: number; width: number; height: number };
function PopImage({
  clock,
  source,
  box,
  start,
  origin,
  timing,
  onLoad,
}: {
  onLoad: () => void;
  clock: Animated.Value;
  source: number;
  box: Placed;
  start: number;
  origin: string;
  timing?: Parameters<typeof popIn>[2];
}) {
  const { opacity, scale } = popIn(clock, start, timing);
  return (
    <Animated.Image
      source={source}
      onLoadEnd={onLoad}
      style={{
        position: 'absolute',
        ...box,
        opacity,
        transformOrigin: origin,
        transform: [{ scale }],
      }}
    />
  );
}
/** A label sliding up 8 → -1.8 → 0.45 → 0 while it fades in. */
function RiseImage({
  clock,
  source,
  box,
  start,
  onLoad,
}: {
  onLoad: () => void;
  clock: Animated.Value;
  source: number;
  box: Placed;
  start: number;
}) {
  const rise: Keyframe[] = [
    [onbAt(start), 8, ease.out],
    [onbAt(start + 7.5), -1.8, ease.inOut],
    [onbAt(start + 13), 0.45, ease.inOut],
    [onbAt(start + 18), 0],
  ];
  return (
    <Animated.Image
      source={source}
      onLoadEnd={onLoad}
      style={{
        position: 'absolute',
        ...box,
        opacity: track(clock, [
          [onbAt(start), 0, ease.out],
          [onbAt(start + 5.5), 1],
        ]),
        transform: [{ translateY: track(clock, rise) }],
      }}
    />
  );
}
// Onboarding 1 (1048:9333): the four topic tiles pop in together, each growing from the corner
// that faces the middle, while its label rises in.
const onb1Tiles = [
  {
    name: 'an-toan',
    tile: require('../../assets/figma/onboarding/onb1-an-toan.png'),
    label: require('../../assets/figma/onboarding/onb1-label-an-toan.png'),
    box: { left: 1.38, top: 1.32, width: 165.575, height: 165.575 },
    labelAt: { left: 37, top: 125 },
    origin: '102.968% 99.6%',
  },
  {
    name: 'tu-lap',
    tile: require('../../assets/figma/onboarding/onb1-tu-lap.png'),
    label: require('../../assets/figma/onboarding/onb1-label-tu-lap.png'),
    box: { left: 172.25, top: 0, width: 166.237, height: 166.237 },
    labelAt: { left: 210, top: 125.17 },
    // Figma's top-right origin, on a layer turned 180°.
    origin: '0% 100%',
  },
  {
    name: 'suc-khoe',
    tile: require('../../assets/figma/onboarding/onb1-suc-khoe.png'),
    label: require('../../assets/figma/onboarding/onb1-label-suc-khoe.png'),
    box: { left: 0, top: 162.93, width: 165.575, height: 165.575 },
    labelAt: { left: 44.33, top: 284 },
    origin: '103.8% 2%',
  },
  {
    name: 'xa-hoi',
    tile: require('../../assets/figma/onboarding/onb1-xa-hoi.png'),
    label: require('../../assets/figma/onboarding/onb1-label-xa-hoi.png'),
    box: { left: 176.17, top: 164.91, width: 167.562, height: 167.562 },
    labelAt: { left: 217.33, top: 286.77 },
    origin: '-2.569% 0.79%',
  },
];
const LABEL = { width: 90.073, height: 26.492 };
const onb2Art = {
  central: require('../../assets/figma/onboarding/onb2-central.png'),
  icons: require('../../assets/figma/onboarding/onb2-icons.png'),
};
/** Every picture of each onboarding screen, the lettering first. */
const onboardingImages: number[][] = [
  [onboardingSteps[0].lettering.source, ...onb1Tiles.flatMap((t) => [t.tile, t.label])],
  [onboardingSteps[1].lettering.source, onb2Art.central, onb2Art.icons],
  [onboardingSteps[2].lettering.source, onboardingSteps[2].art.source],
];
/** Loads the onboarding pictures ahead of time, out of sight, so each screen opens at once. */
function OnboardingPreload() {
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1, opacity: 0 }}
    >
      {onboardingImages.flat().map((source, i) => (
        <Image key={i} source={source} style={{ position: 'absolute', width: 1, height: 1 }} />
      ))}
    </View>
  );
}
function OnboardingArt({
  step,
  box,
  clock,
  onLoad,
}: {
  step: number;
  box: Placed;
  clock: Animated.Value;
  onLoad: () => void;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Ảnh minh họa giới thiệu LifeLab"
      style={{ position: 'absolute', ...box }}
    >
      {step === 1 &&
        onb1Tiles.map((t) => (
          <View key={t.name} style={{ position: 'absolute', inset: 0 }}>
            <PopImage
              clock={clock}
              source={t.tile}
              box={t.box}
              start={0}
              origin={t.origin}
              onLoad={onLoad}
            />
            <RiseImage
              clock={clock}
              source={t.label}
              box={{ ...t.labelAt, ...LABEL }}
              start={0}
              onLoad={onLoad}
            />
          </View>
        ))}
      {/* Onboarding 2 (2642:6649): the characters pop in with the icons around them. */}
      {step === 2 && (
        <>
          <PopImage
            clock={clock}
            source={onb2Art.central}
            onLoad={onLoad}
            box={{ left: 0, top: 0, width: 350, height: 330.4 }}
            start={0}
            origin="48.4% 56.7%"
          />
          <PopImage
            clock={clock}
            source={onb2Art.icons}
            onLoad={onLoad}
            box={{ left: 11.7, top: 13.7, width: 323.6, height: 231.6 }}
            start={0}
            origin="50% 50%"
            timing={{ fade: 6.75, peak: 11.5, end: 23.75, from: 0.91, over: 1.025 }}
          />
        </>
      )}
      {/* Onboarding 3 (1048:9375): the whole picture pops in. */}
      {step === 3 && (
        <PopImage
          clock={clock}
          source={onboardingSteps[2].art.source}
          onLoad={onLoad}
          box={{ left: 0, top: 0, width: box.width, height: box.height }}
          start={0}
          origin="50% 50%"
          timing={{ fade: 6, peak: 11.5, end: 21.5 }}
        />
      )}
    </View>
  );
}
function OnboardingStage({ step }: { step: number }) {
  const { title, caption, lettering, art } = onboardingSteps[step - 1];
  // The stage keeps Figma's layout and shrinks as a whole on screens shorter than the design.
  const [scale, setScale] = useState(1);
  // Nothing shows until every picture of this screen is in (at most 2.5 s on a slow network);
  // then the text and the pictures play the same clock.
  const [loaded, setLoaded] = useState(0);
  const [late, setLate] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLate(true), 2500);
    return () => clearTimeout(timer);
  }, []);
  const clock = useTimeline(ONB_MS, late || loaded >= onboardingImages[step - 1].length);
  const onLoad = () => setLoaded((n) => n + 1);
  const text = popIn(clock, 0, { from: 0.94, over: 1.02 });
  const textMotion = { opacity: text.opacity, transform: [{ scale: text.scale }] };
  return (
    <View
      // The lettering of step 3 is wider than the stage; clip it so the page cannot scroll sideways.
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: -20,
        overflow: 'hidden',
      }}
      onLayout={(e) => setScale(Math.min(1, e.nativeEvent.layout.height / ONBOARDING_STAGE.height))}
    >
      <View style={{ ...ONBOARDING_STAGE, transform: [{ scale }] }}>
        <Animated.Image
          source={lettering.source}
          onLoadEnd={onLoad}
          accessibilityRole="header"
          accessibilityLabel={title}
          style={{
            ...textMotion,
            position: 'absolute',
            left: lettering.left,
            top: lettering.top,
            width: lettering.width,
            height: lettering.height,
          }}
        />
        {/* Figma Body/B16: Quicksand Medium 16/24, Primary/800, 288 wide, centred. */}
        <Animated.View
          style={{ ...textMotion, position: 'absolute', left: 31, top: 136, width: 288 }}
        >
          <T size={16} center style={{ lineHeight: 24, color: colors.primary[800] }}>
            {caption.join('\n')}
          </T>
        </Animated.View>
        <OnboardingArt
          step={step}
          clock={clock}
          onLoad={onLoad}
          box={{ left: art.left, top: art.top, width: art.width, height: art.height }}
        />
      </View>
    </View>
  );
}
function OnboardingDots({ step }: { step: number }) {
  return (
    <Row style={{ justifyContent: 'center', gap: 8 }}>
      {[1, 2, 3].map((i) => (
        <View
          key={i}
          style={{
            width: i === step ? 10 : 8,
            height: i === step ? 10 : 8,
            borderRadius: 5,
            backgroundColor: i === step ? colors.primary[500] : 'transparent',
            borderWidth: i === step ? 0 : 1,
            borderColor: colors.primary[500],
          }}
        />
      ))}
    </Row>
  );
}
function SocialButton({
  label,
  icon,
  onPress,
}: {
  label: string;
  icon: string;
  onPress: () => void;
}) {
  // Figma social buttons reuse the Input box: 48 high, 1.5px Border/light, radius 8, 24px icon.
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 48,
        borderWidth: 1.5,
        borderColor: authColors.border,
        borderRadius: 8,
        paddingHorizontal: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: pressed ? colors.primary[100] : '#FFFFFF',
      })}
    >
      <Icon name={icon} size={24} />
      <T size={16} style={{ color: authColors.text }}>
        {label}
      </T>
    </Pressable>
  );
}
function AuthSwitch({ register }: { register: boolean }) {
  return (
    <Row style={{ justifyContent: 'center', gap: 4 }}>
      <T size={14} style={{ color: authColors.caption }}>
        {register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}
      </T>
      {/* Note/Label Text/secondary link, underlined like the agreement links. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={register ? 'Đăng nhập' : 'Đăng ký'}
        onPress={() => go(register ? 'login' : 'register', {}, true)}
        hitSlop={8}
      >
        <T
          size={14}
          style={{ lineHeight: 22, color: authColors.link, textDecorationLine: 'underline' }}
        >
          {register ? 'Đăng nhập' : 'Đăng ký'}
        </T>
      </Pressable>
    </Row>
  );
}

// "Đăng ký thành công": the picture pops in, the tick stamps on, then paper confetti falls.
const SUCCESS_MS = 4200;
const confettiColors = ['#5B9FEC', '#97C757', '#E9A23B', '#CF4A3E', '#8E66D3', '#F4CBC4'];
/** 28 strips spread over the width, each with its own size, delay, speed, sway and spin. */
const confetti = Array.from({ length: 28 }, (_, i) => {
  const mix = (n: number) => (((i + 1) * n) % 97) / 97;
  return {
    left: `${Math.round(mix(37) * 96)}%` as const,
    color: confettiColors[i % confettiColors.length],
    width: 6 + Math.round(mix(53) * 4),
    height: 12 + Math.round(mix(29) * 8),
    start: 350 + mix(61) * 1300,
    time: 1700 + mix(43) * 800,
    sway: (mix(71) - 0.5) * 70,
    spin: (mix(83) - 0.5) * 1440,
  };
});
function Confetti({ clock }: { clock: Animated.Value }) {
  const { height } = useWindowDimensions();
  return (
    <View pointerEvents="none" aria-hidden style={{ position: 'absolute', inset: 0 }}>
      {confetti.map((bit, i) => {
        const end = bit.start + bit.time;
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              top: -30,
              left: bit.left,
              width: bit.width,
              height: bit.height,
              borderRadius: 3,
              backgroundColor: bit.color,
              opacity: track(clock, [
                [bit.start, 0, 'step'],
                [bit.start + 1, 1],
                [end - 400, 1],
                [end, 0],
              ]),
              transform: [
                {
                  translateY: track(clock, [
                    [bit.start, 0],
                    [end, height * 0.85],
                  ]),
                },
                {
                  translateX: track(clock, [
                    [bit.start, 0, ease.inOut],
                    [bit.start + bit.time / 2, bit.sway, ease.inOut],
                    [end, 0],
                  ]),
                },
                {
                  rotate: clock.interpolate({
                    inputRange: [bit.start, end],
                    outputRange: ['0deg', `${Math.round(bit.spin)}deg`],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            }}
          />
        );
      })}
    </View>
  );
}
function SignupSuccess() {
  const [still] = useState(reducedMotion);
  // The show starts once the picture is in (at most 1.5 s on a slow network).
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1500);
    return () => clearTimeout(timer);
  }, []);
  const clock = useTimeline(SUCCESS_MS, ready && !still);
  const pop = (start: number, from: number, over: number) =>
    still
      ? undefined
      : {
          opacity: track(clock, [
            [start, 0, ease.out],
            [start + 160, 1],
          ]),
          transform: [
            {
              scale: track(clock, [
                [start, from, ease.out],
                [start + 260, over, ease.inOut],
                [start + 480, 1],
              ]),
            },
          ],
        };
  return (
    <Screen
      scroll={false}
      footer={
        <Button
          label="Bắt đầu học"
          tint={successButton}
          onPress={() => go('choose-mascot', {}, true)}
        />
      }
    >
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel="Đăng ký thành công! Các mascot LifeLab chúc mừng bạn"
        // Out to the screen's edges, over the content's padding: what pops or falls is clipped there.
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          margin: -20,
          padding: 20,
          overflow: 'hidden',
        }}
      >
        {/* Figma "Đăng ký thành công": the four mascots and confetti around a green ball with a
            white tick, 379×310 and centred. */}
        <Animated.View
          style={[
            { width: '100%', maxWidth: SUCCESS_ART.width, aspectRatio: SUCCESS_ART.ratio },
            pop(0, 0.7, 1.06),
          ]}
        >
          <Image
            source={require('../../assets/figma/signup-success.png')}
            onLoadEnd={() => setReady(true)}
            resizeMode="contain"
            style={{ width: '100%', height: '100%' }}
          />
          {/* The tick grows out of the middle of the ball. */}
          <Animated.View
            style={[
              { position: 'absolute', inset: 0, transformOrigin: '50.3% 82%' },
              pop(480, 0, 1.3),
            ]}
          >
            <Svg
              viewBox={`0 0 ${SUCCESS_ART.width} ${SUCCESS_ART.height}`}
              style={{ position: 'absolute', inset: 0 }}
            >
              <Path d={SUCCESS_TICK} fill="#FFFFFF" />
            </Svg>
          </Animated.View>
        </Animated.View>
        {!still && <Confetti clock={clock} />}
      </View>
    </Screen>
  );
}
export function AuthScreen({ id }: { id: ScreenId }) {
  const demo = useDemo();
  // Figma shows every auth form empty, with its placeholders.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [otp, setOtp] = useState('');
  const [sent, setSent] = useState(false);
  const [resetError, setResetError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [socialProvider, setSocialProvider] = useState('');
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  if (id.startsWith('onboarding-')) {
    const step = Number(id.split('-')[1]);
    // Figma "On boarding 1–3": the stage centred, progress dots 16 above the 48px "Tiếp tục"
    // button, then a 48px "Bỏ qua" row. The last step has only "Bắt đầu học", at the bottom.
    return (
      <Screen
        scroll={false}
        footer={
          <View>
            <Button
              label={step < 3 ? 'Tiếp tục' : 'Bắt đầu học'}
              onPress={() =>
                go(step < 3 ? (`onboarding-${step + 1}` as ScreenId) : 'login', {}, true)
              }
            />
            {step < 3 && (
              <Pressable
                accessibilityRole="button"
                onPress={() => go('login', {}, true)}
                style={{ height: 48, justifyContent: 'center', alignSelf: 'center' }}
              >
                <T bold size={18} style={{ color: colors.primary[600], lineHeight: 26 }}>
                  Bỏ qua
                </T>
              </Pressable>
            )}
          </View>
        }
      >
        <OnboardingStage key={step} step={step} />
        <OnboardingPreload />
        {/* 16 above the button: cancels the body's 20 and the footer's 12 padding. */}
        <View style={{ marginBottom: -16 }}>
          <OnboardingDots step={step} />
        </View>
      </Screen>
    );
  }
  if (id === 'choose-mascot') return <ChooseMascot />;
  if (id === 'signup-success') return <SignupSuccess />;
  if (id === 'forgot-password')
    return (
      // Figma "Quên mật khẩu" (1557:7410): one field, then "Gửi mã xác nhận" 24 below.
      <Screen title="Quên mật khẩu">
        <Field
          label="Email hoặc số điện thoại"
          tone="auth"
          spacing={24}
          placeholder="Nhập email hoặc số điện thoại"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />
        <Button
          label="Gửi mã xác nhận"
          onPress={() => {
            demo.setEmail(email.trim() || demo.email);
            go('verify', { mode: 'reset' });
          }}
        />
      </Screen>
    );
  // Figma "Đặt lại mật khẩu" (1947:8953): the new password twice (with the eye), 20 apart,
  // then "Lưu mật khẩu mới" 20 below. The demo account keeps its password; this only checks the
  // two match and goes back to the login.
  if (id === 'reset-password')
    return (
      <Screen title="Đặt lại mật khẩu" onBack={() => go('login', {}, true)}>
        <Field
          label="Mật khẩu mới"
          tone="auth"
          spacing={20}
          placeholder="Nhập mật khẩu mới"
          secureTextEntry
          autoComplete="off"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setResetError('');
          }}
        />
        <Field
          label="Nhập lại mật khẩu mới"
          tone="auth"
          spacing={resetError ? 8 : 20}
          placeholder="Nhập lại mật khẩu mới"
          secureTextEntry
          autoComplete="off"
          value={name}
          onChangeText={(value) => {
            setName(value);
            setResetError('');
          }}
        />
        {!!resetError && (
          <T size={12} style={{ color: themeColors.errorRed, marginBottom: 16 }}>
            {resetError}
          </T>
        )}
        <Button
          label="Lưu mật khẩu mới"
          disabled={!password || !name}
          onPress={() => {
            if (password !== name) {
              setResetError('Hai mật khẩu chưa giống nhau.');
              return;
            }
            setPassword('');
            setName('');
            go('login', {}, true);
          }}
        />
      </Screen>
    );
  if (id === 'verify')
    return (
      <Screen>
        <Gap size={28} />
        <AuthHeading title="Xác thực" kind="verify" />
        <Gap size={48} />
        <View style={{ gap: 16, paddingHorizontal: 4 }}>
          <View style={{ gap: 4, alignItems: 'center' }}>
            <T center size={14} style={{ maxWidth: 320, lineHeight: 18, color: authColors.text }}>
              {mode === 'reset'
                ? 'Vui lòng nhập mã xác thực được gửi đến email của bạn.'
                : 'Vui lòng nhập mã xác thực được gửi đến số điện thoại/email của bạn.'}
            </T>
            <T size={14} style={{ lineHeight: 22, color: authColors.text }}>
              {mode === 'reset' ? demo.email : maskContact(demo.registrationPhone)}
            </T>
          </View>
          <OtpField
            value={otp}
            error={!!otpError}
            onChangeText={(value) => {
              setOtp(value);
              setOtpError('');
            }}
          />
          {!!otpError && (
            <T center size={12} style={{ color: themeColors.errorRed }}>
              {otpError}
            </T>
          )}
          <Row style={{ justifyContent: 'center', gap: 8 }}>
            <Pressable accessibilityRole="button" onPress={() => setSent(true)} hitSlop={8}>
              <T size={14} style={{ lineHeight: 18, color: authColors.text }}>
                {sent ? 'Đã gửi lại mã' : 'Gửi lại mã'}
              </T>
            </Pressable>
            <T size={14} style={{ lineHeight: 18, color: authColors.text }}>
              00:59
            </T>
          </Row>
        </View>
        <Gap size={48} />
        {/* Figma: grey disabled "Xác nhận" until all six digits are in. */}
        <Button
          label="Xác nhận"
          disabled={otp.length < 6}
          onPress={() => {
            if (otp !== DEMO_OTP) {
              setOtpError('Mã xác thực không đúng.');
              return;
            }
            setOtp('');
            setOtpError('');
            if (mode !== 'reset') demo.startNewAccount();
            go(mode === 'reset' ? 'reset-password' : 'signup-success', {}, true);
          }}
        />
      </Screen>
    );
  const register = id === 'register';
  const submit = () => {
    if (register) {
      demo.setName(name.trim() || DEMO_ACCOUNT.name);
      // One field takes either an email or a phone number.
      const contact = email.trim();
      demo.setEmail(contact.includes('@') ? contact : DEMO_ACCOUNT.email);
      demo.setRegistrationPhone(contact);
      go('verify');
      return;
    }
    // Demo without a server: any account and password sign in.
    setPassword('');
    demo.setName(DEMO_ACCOUNT.name);
    demo.setEmail(DEMO_ACCOUNT.email);
    go('home', {}, true);
  };
  const emailField = (
    <Field
      label="Email /Số điện thoại"
      required
      tone="auth"
      spacing={16}
      accessibilityLabel="Email"
      placeholder="Nhập email/số điện thoại"
      keyboardType="email-address"
      autoCapitalize="none"
      value={email}
      onChangeText={setEmail}
      autoComplete="email"
    />
  );
  const passwordField = (
    <Field
      label="Mật khẩu"
      required={register}
      tone="auth"
      spacing={register ? 16 : 4}
      placeholder="Nhập mật khẩu"
      secureTextEntry
      value={password}
      onChangeText={setPassword}
      autoComplete="off"
    />
  );
  // Figma "Đăng ký" (1048:9583): header, five fields 16 apart, agreement 8 under the last,
  // then the button 24 below.
  if (register)
    return (
      <Screen footer={<AuthSwitch register />}>
        <Gap size={4} />
        <AuthHeading title="Đăng ký" kind="register" />
        <Gap size={20} />
        {emailField}
        <Field
          label="Họ và tên"
          tone="auth"
          placeholder="Nhập họ và tên"
          value={name}
          onChangeText={setName}
          spacing={16}
          autoComplete="name"
        />
        <Field
          label="Độ tuổi"
          tone="auth"
          placeholder="Nhập số tuổi"
          keyboardType="number-pad"
          maxLength={2}
          value={age}
          onChangeText={(value) => setAge(value.replace(/\D/g, ''))}
          spacing={16}
        />
        {passwordField}
        <Field
          label="Xác nhận mật khẩu"
          required
          tone="auth"
          spacing={8}
          placeholder="Nhập lại mật khẩu"
          secureTextEntry
          autoComplete="off"
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel="Đồng ý điều khoản"
          aria-checked={agreed}
          onPress={() => setAgreed(!agreed)}
          hitSlop={8}
        >
          <Row style={{ gap: 4 }}>
            <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
              <View
                style={{
                  width: 17,
                  height: 17,
                  borderRadius: 3.3,
                  borderWidth: 1,
                  borderColor: authColors.buttonEdge,
                  backgroundColor: agreed ? authColors.buttonEdge : 'transparent',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {agreed && <Icon name="check" size={12} color="#FFFFFF" />}
              </View>
            </View>
            <T size={12} style={{ flex: 1, lineHeight: 18, color: authColors.text }}>
              Đồng ý với{' '}
              <T size={12} style={agreementLink}>
                Điều khoản sử dụng
              </T>{' '}
              và{' '}
              <T size={12} style={agreementLink}>
                Chính sách bảo mật
              </T>
            </T>
          </Row>
        </Pressable>
        <Gap size={24} />
        <Button label="Đăng ký" tint={authButton} onPress={submit} />
      </Screen>
    );
  // Figma "Đăng nhập": header, form, "Hoặc tiếp tục với" divider and social buttons, 32 apart.
  return (
    <Screen footer={<AuthSwitch register={false} />}>
      <Gap size={31} />
      <AuthHeading title="Đăng nhập" kind="login" />
      <Gap size={32} />
      {emailField}
      {passwordField}
      <Row style={{ justifyContent: 'flex-end', marginBottom: 16 }}>
        <Pressable accessibilityRole="button" onPress={() => go('forgot-password')} hitSlop={8}>
          <T size={14} style={{ lineHeight: 22, color: authColors.link }}>
            Quên mật khẩu?
          </T>
        </Pressable>
      </Row>
      <Button label="Đăng nhập" tint={authButton} onPress={submit} />
      <Gap size={32} />
      <Row style={{ gap: 12 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: authColors.text }} />
        <T size={12} style={{ color: authColors.text }}>
          Hoặc tiếp tục với
        </T>
        <View style={{ flex: 1, height: 1, backgroundColor: authColors.text }} />
      </Row>
      <Gap size={16} />
      <View style={{ gap: 8 }}>
        <SocialButton
          label="Tiếp tục với Google"
          icon="Google"
          onPress={() => setSocialProvider('Google')}
        />
        <SocialButton
          label="Tiếp tục với Apple"
          icon="Apple"
          onPress={() => setSocialProvider('Apple')}
        />
      </View>
      <Notice
        visible={!!socialProvider}
        title={`Đăng nhập với ${socialProvider}`}
        description="Vui lòng đăng nhập bằng email và mật khẩu."
        onClose={() => setSocialProvider('')}
      />
    </Screen>
  );
}
/** "0912345678" → "******5678"; "an@mail.com" → "******@mail.com". */
function maskContact(value: string) {
  if (value.includes('@')) return `******${value.slice(value.indexOf('@'))}`;
  const digits = value.replace(/\D/g, '');
  if (!digits.length) return '******';
  const visibleCount = Math.min(4, digits.length - 1);
  return (
    '*'.repeat(digits.length - visibleCount) + (visibleCount ? digits.slice(-visibleCount) : '')
  );
}

// Figma "Chọn mascot" (1987:8904) and "Xem trước mascot" (1993:7176): before a pick, a grey face
// and a hint sit above the four mascots; after it, a 224px preview of the chosen one.
function ChooseMascot() {
  const { setMascot } = useDemo();
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <Screen
      title="Chọn nhân vật của bạn"
      onBack={() => go('signup-success', {}, true)}
      footer={
        // A new account is already signed in: it goes on to the home page, not back to the login.
        <Button
          label="Lưu"
          disabled={picked === null}
          onPress={() => {
            if (picked !== null) setMascot(mascotOrder[picked]);
            go('home', {}, true);
          }}
        />
      }
    >
      <View style={{ alignItems: 'center', gap: 12 }}>
        <View style={{ height: 252, alignItems: 'center', paddingTop: picked === null ? 65 : 14 }}>
          {picked === null ? (
            <View style={{ alignItems: 'center', gap: 12 }}>
              {/* Figma "mascot" (1993:7250), 47×47. */}
              <Svg width={47} height={47} viewBox="0 0 47 47">
                <Circle cx={23.5} cy={23.5} r={19.1} fill={colors.neutral[200]} />
                <Circle cx={16.65} cy={18.6} r={2.45} fill={colors.primary[50]} />
                <Circle cx={30.35} cy={18.6} r={2.45} fill={colors.primary[50]} />
                <Path
                  d="M17.625 27.4167H29.375C29.375 27.4167 29.375 33.2917 23.5 33.2917C17.625 33.2917 17.625 27.4167 17.625 27.4167Z"
                  fill={colors.primary[50]}
                  stroke={colors.primary[50]}
                  strokeWidth={2.9375}
                  strokeLinejoin="round"
                />
              </Svg>
              <T center size={16} style={{ lineHeight: 24, color: colors.neutral[300] }}>
                {'Chọn nhân vật bạn yêu thích\nđể đồng hành'}
              </T>
            </View>
          ) : (
            <Image source={skillGroups[picked].mascot} style={{ width: 224, height: 224 }} />
          )}
        </View>
        <MascotGrid picked={picked} onPick={setPicked} />
      </View>
    </Screen>
  );
}
