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

const coursePages = /^(skill|lesson-|game|result$)/;

/**
 * Back from the page with the 4 lessons: to the page the learner started from. A course opened
 * from the home page, the tasks or a class goes straight back there, past the group or search page
 * in between; one opened from the "Kỹ năng" tab goes back one page.
 */
export function useBackFromLessons() {
  const navigation = useNavigation();
  return () => {
    const state = navigation.getState();
    const names =
      state?.routes.map(
        (route) => (route.params as { screen?: string } | undefined)?.screen ?? route.name,
      ) ?? [];
    // The first page of this visit to the course; the one before it is where the learner was.
    let first = state?.index ?? 0;
    while (first > 0 && coursePages.test(names[first - 1])) first--;
    if (state && first > 0 && names[first] !== 'skills') router.dismiss(state.index - first + 1);
    else back('skills');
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
