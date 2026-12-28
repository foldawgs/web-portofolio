import { useSyncExternalStore, type MouseEvent } from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';
const storageKey = 'after-hours-theme';
const subscribers = new Set<() => void>();

function readTheme(): Theme {
  try {
    return localStorage.getItem(storageKey) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

let theme = readTheme();

function applyThemeAssets() {
  document.documentElement.dataset.theme = theme;
  const icon = document.querySelector<HTMLLinkElement>('#site-favicon');
  if (icon) icon.href = `${import.meta.env.BASE_URL}favicon-${theme}.png`;
}

applyThemeAssets();

function subscribe(callback: () => void) {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
}

function getTheme() {
  return theme;
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme);
}

function applyTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  applyThemeAssets();
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // Keep the current choice in memory when storage is unavailable.
  }
  for (const callback of subscribers) callback();
}

let rippleActive = false;

function commitTheme() {
  flushSync(applyTheme);
}

function endRipple() {
  rippleActive = false;
}

export function toggleTheme(event: MouseEvent<HTMLButtonElement>) {
  if (rippleActive) return;
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme();
    return;
  }
  const button = event.currentTarget.getBoundingClientRect();
  const x = button.left + button.width / 2;
  const y = button.top + button.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const style = document.documentElement.style;
  style.setProperty('--ripple-x', `${x}px`);
  style.setProperty('--ripple-y', `${y}px`);
  style.setProperty('--ripple-radius', `${Math.ceil(radius)}px`);
  rippleActive = true;
  const transition = document.startViewTransition(commitTheme);
  void transition.ready.catch(endRipple);
  void transition.finished.then(endRipple, endRipple);
}
