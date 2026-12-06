import { router } from 'expo-router';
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
