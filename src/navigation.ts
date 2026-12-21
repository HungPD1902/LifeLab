import { router, useNavigation } from 'expo-router';
import type { ScreenId } from './data/screens';

export function go(
  screen: ScreenId | 'screens',
  params: Record<string, string> = {},
  replace = false,
) {
  const pathname = screen === 'splash' ? '/' : `/${screen}`;
  const href = { pathname: pathname as '/[screen]', params };
  if (replace) router.replace(href);
  else router.push(href);
}

export function back(fallback: ScreenId = 'home') {
  if (router.canGoBack()) router.back();
  else go(fallback, {}, true);
}

/**
 * Leaves a game or its result for the skill page with the 4 lessons ("skill - chi tiết").
 * That page, the lesson pages and the result all share the route `[screen]`, so `dismissTo` would
 * only turn the nearest of them into it and leave the older ones underneath for "back" to walk
 * through. This drops everything above the first skill page instead.
 */
export function useBackToLessons() {
  const navigation = useNavigation();
  return (title = 'An toàn khi có cháy') => {
    const state = navigation.getState();
    const at =
      state?.routes.findIndex(
        (route) => (route.params as { screen?: string } | undefined)?.screen === 'skill-detail',
      ) ?? -1;
    if (state && at >= 0 && at < state.index) router.dismiss(state.index - at);
    else router.replace({ pathname: '/[screen]', params: { screen: 'skill-detail', title } });
  };
}

// Tab switches slide the new tab's content in from the side of the tab that was pressed
// (the tab bar itself stays still); see `useTabSlide` in components/ui.tsx.
const tabOrder = ['home', 'skills', 'classes', 'profile'];
let pendingTabSlide = 0;

export function switchTab(from: string, to: ScreenId) {
  if (from === to) return;
  pendingTabSlide = Math.sign(tabOrder.indexOf(to) - tabOrder.indexOf(from));
  go(to, {}, true);
}

/** -1 / 1 when the screen being shown was opened by a tab press to its left / right, else 0. */
export function peekTabSlide() {
  return pendingTabSlide;
}

export function clearTabSlide() {
  pendingTabSlide = 0;
}
