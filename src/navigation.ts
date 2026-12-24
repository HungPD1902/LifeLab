import { router, useNavigation } from 'expo-router';
import { Platform } from 'react-native';
import type { ScreenId } from './data/screens';
import { canLearn } from './data/skills';

export function go(
  screen: ScreenId | 'screens',
  params: Record<string, string> = {},
  replace = false,
) {
  if (screen === 'skill-detail' && params.title && !canLearn(params.title)) return;
  const pathname = screen === 'splash' ? '/' : `/${screen}`;
  const href = { pathname: pathname as '/[screen]', params };
  if (replace) router.replace(href);
  else {
    // The web has no native page transition: the new page slides in from the right.
    if (Platform.OS === 'web') pendingSlide = 1;
    router.push(href);
  }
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

const skillPages = ['skills', 'skill-search', 'skill-category', 'skill-detail'];

/**
 * Leaves a game or its result for the page the learner came from: a course opened from the home
 * page, a task or a class goes back there. One opened from the "Kỹ năng" tab (or straight from a
 * link) goes back to its 4 lessons.
 */
export function useLeaveGame() {
  const navigation = useNavigation();
  const backToLessons = useBackToLessons();
  return (title?: string) => {
    const state = navigation.getState();
    const names =
      state?.routes.map(
        (route) => (route.params as { screen?: string } | undefined)?.screen ?? route.name,
      ) ?? [];
    // The last visit to the skill pages, and the page just before it.
    let first = names.findLastIndex((name) => skillPages.includes(name));
    while (first > 0 && skillPages.includes(names[first - 1])) first--;
    if (state && first > 0 && names[first] !== 'skills') router.dismiss(state.index - first + 1);
    else backToLessons(title);
  };
}

// Tab switches slide the new tab's content in from the side of the tab that was pressed
// (the tab bar itself stays still); see `usePageSlide` in components/ui.tsx.
const tabOrder = ['home', 'skills', 'classes', 'profile'];
let pendingSlide = 0;

export function switchTab(from: string, to: ScreenId) {
  if (from === to) return;
  pendingSlide = Math.sign(tabOrder.indexOf(to) - tabOrder.indexOf(from));
  go(to, {}, true);
}

/** The side the screen being shown comes from: -1 left, 1 right (a page, a tab), 0 no slide. */
export function peekSlide() {
  return pendingSlide;
}

export function clearSlide() {
  pendingSlide = 0;
}
