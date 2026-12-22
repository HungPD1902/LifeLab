import { useEffect, useState } from 'react';
import { Animated, Easing, Platform } from 'react-native';

// Figma keyframe motion (get_motion_context) played with Animated: one clock runs from 0 to the
// timeline's length in ms, and each property follows its keyframes on that clock.

/** How a keyframe moves on to the next one: an easing, 'step' (hold, then jump) or linear. */
export type Ease = ((t: number) => number) | 'step' | undefined;
/** [time in ms, value, easing to the next keyframe] */
export type Keyframe = [number, number, Ease?];

export const ease = {
  out: Easing.bezier(0, 0, 0.58, 1),
  inOut: Easing.bezier(0.42, 0, 0.58, 1),
  bezier: (x1: number, y1: number, x2: number, y2: number) => Easing.bezier(x1, y1, x2, y2),
};

/** The browser asks for less motion (the web only; phones keep their system animations). */
export const reducedMotion = () =>
  Platform.OS === 'web' &&
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** A value that fills up from 0 to `target`, and moves on from there when the target changes. */
export function useGrow(target: number) {
  const [value] = useState(() => new Animated.Value(reducedMotion() ? target : 0));
  useEffect(() => {
    if (reducedMotion()) {
      value.setValue(target);
      return;
    }
    const run = Animated.timing(value, {
      toValue: target,
      duration: 900,
      delay: 150,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // widths cannot run natively
    });
    run.start();
    return () => run.stop();
  }, [value, target]);
  return value;
}

/** `useGrow` as a whole number, for texts and drawings that follow the fill. */
export function useCountUp(target: number) {
  const value = useGrow(target);
  const [count, setCount] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    const id = value.addListener(({ value: now }) => setCount(Math.round(now)));
    return () => value.removeListener(id);
  }, [value]);
  return count;
}

/** A property of the timeline: the keyframes sampled into an interpolation of the clock. */
export function track(clock: Animated.Value, frames: Keyframe[]) {
  const input: number[] = [];
  const output: number[] = [];
  const push = (t: number, v: number) => {
    if (input.length && t <= input[input.length - 1]) t = input[input.length - 1] + 0.001;
    input.push(t);
    output.push(v);
  };
  if (frames[0][0] > 0) push(0, frames[0][1]);
  frames.forEach(([t0, v0, how], i) => {
    const next = frames[i + 1];
    if (!next) return push(t0, v0);
    const [t1, v1] = next;
    if (how === 'step') {
      push(t0, v0);
      push(t1 - 0.01, v0);
    } else if (how) {
      for (let k = 0; k < 16; k++) push(t0 + ((t1 - t0) * k) / 16, v0 + (v1 - v0) * how(k / 16));
    } else push(t0, v0);
  });
  return clock.interpolate({ inputRange: input, outputRange: output, extrapolate: 'clamp' });
}

/** A clock that runs once from 0 to `duration` ms, from the moment `ready` is true. */
export function useTimeline(duration: number, ready = true) {
  const [clock] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!ready) return;
    const run = Animated.timing(clock, {
      toValue: duration,
      duration,
      easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web',
    });
    run.start();
    return () => run.stop();
  }, [clock, duration, ready]);
  return clock;
}
