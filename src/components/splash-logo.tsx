import { Animated, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import * as art from './splash-logo-art';
import { ease, track, useTimeline, type Keyframe } from './motion';

// Figma "Khởi động" (1048:9320), "LifeLab logo reveal" (2284:7419), 3 s, played once:
// the seven letters rise in one after another (fade in, 8px up with a small overshoot), a pale
// outline flashes behind them, the yellow star pops in over the "i", then grows past the screen
// while turning the background colour, so the logo is wiped away before onboarding.
export const SPLASH_MS = 2999.605;
const at = (percent: number) => (SPLASH_MS * percent) / 100;
const LOGO = { width: 354, height: 132.881 };
const SURFACE = '#F7FCFF';

// Placement on the 354 × 132.881 logo (left from Figma's % margins), and when each letter starts.
const letters = [
  { xml: art.letter_l1, left: 14.585, top: 27.18, width: 60.4464, height: 89.912, start: 12.591 },
  { xml: art.letter_i, left: 69.419, top: 51.84, width: 20.7605, height: 41.967, start: 16.788 },
  { xml: art.letter_f, left: 93.491, top: 14.59, width: 52.3162, height: 103.708, start: 20.985 },
  { xml: art.letter_e, left: 131.9, top: 48.88, width: 48.8856, height: 59.9965, start: 25.182 },
  { xml: art.letter_l2, left: 186.098, top: 24.02, width: 58.7807, height: 89.9558, start: 29.379 },
  { xml: art.letter_a, left: 236.861, top: 35.19, width: 47.7355, height: 54.805, start: 33.576 },
  { xml: art.letter_b, left: 288.05, top: 29.15, width: 51.3763, height: 83.8879, start: 37.773 },
];
const STAR = { left: 64.994, top: 31.01, width: 22.8205, height: 20.3861 };

export function SplashLogo() {
  const clock = useTimeline(SPLASH_MS);
  const outlineOpacity = track(clock, [
    [at(44.488), 0, ease.inOut],
    [at(52.043), 1, 'step'],
    [at(67.152), 0],
  ]);
  // The star: in at 55%, pops to 1.075 and settles, then from 73% grows 100× while it moves
  // (109.6, 36.1) and its fill turns #F7FCFF (a background-coloured star under the yellow one).
  const starIn = track(clock, [
    [at(54.927), 0, ease.out],
    [at(58.131), 1],
  ]);
  const starYellow = Animated.multiply(
    starIn,
    track(clock, [
      [at(73.253), 1, ease.bezier(0.5, 0, 0.5, 1)],
      [SPLASH_MS, 0],
    ]),
  );
  const starScale = track(clock, [
    [at(54.927), 0.58, ease.out],
    [at(63.624), 1.075, ease.inOut],
    [at(73.236), 1, ease.bezier(0.5, 0, 0.5, 1)],
    [SPLASH_MS, 100],
  ]);
  const move = (to: number) =>
    track(clock, [
      [at(73.253), 0, ease.bezier(0, 0, 0.543, 0.995)],
      [SPLASH_MS, to],
    ]);
  const starBox = {
    position: 'absolute' as const,
    left: STAR.left,
    top: STAR.top,
    width: STAR.width,
    height: STAR.height,
    transform: [{ translateX: move(109.603) }, { translateY: move(36.101) }, { scale: starScale }],
  };
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="LifeLab"
      style={{ width: LOGO.width, height: LOGO.height }}
    >
      <Animated.View style={{ position: 'absolute', inset: 0, opacity: outlineOpacity }}>
        <SvgXml xml={art.outline} width={LOGO.width} height={LOGO.height} />
      </Animated.View>
      {letters.map((l) => {
        const opacity = track(clock, [
          [at(l.start), 0, ease.out],
          [at(l.start + 3.442), 1],
        ]);
        const rise: Keyframe[] = [
          [at(l.start), 8, ease.out],
          [at(l.start + 7.555), -1.9, ease.inOut],
          [at(l.start + 12.591), 0],
        ];
        return (
          <Animated.View
            key={l.left}
            style={{
              position: 'absolute',
              left: l.left,
              top: l.top,
              width: l.width,
              height: l.height,
              opacity,
              transform: [{ translateY: track(clock, rise) }],
            }}
          >
            <SvgXml xml={l.xml} width={l.width} height={l.height} />
          </Animated.View>
        );
      })}
      <Animated.View style={[starBox, { opacity: starIn }]}>
        <SvgXml
          xml={art.star.replace('#FFBA45', SURFACE)}
          width={STAR.width}
          height={STAR.height}
        />
      </Animated.View>
      <Animated.View style={[starBox, { opacity: starYellow }]}>
        <SvgXml xml={art.star} width={STAR.width} height={STAR.height} />
      </Animated.View>
    </View>
  );
}
