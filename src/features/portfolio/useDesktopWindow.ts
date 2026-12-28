import { useEffect, useState, type ChangeEvent } from 'react';

import { openProjects } from './navigation';
import { reactTo } from './companion';

export const desktopApps = [
  { id: 'projects', label: 'Projects', icon: 'folder', x: 0, y: 0 },
  { id: 'profile', label: 'Profile', icon: 'profile', x: 46, y: 21 },
  { id: 'experience', label: 'Experience', icon: 'briefcase', x: 24, y: -12 },
  { id: 'resume', label: 'Resume', icon: 'document', x: -48, y: 22 },
  { id: 'contact', label: 'Contact', icon: 'mail', x: -27, y: 22 },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', x: -39, y: 34 },
] as const;

export type DesktopApp = (typeof desktopApps)[number]['id'];
export type WindowMotion = 'opening' | 'closing' | 'minimizing' | 'restoring';
type DockTarget = { x: number; y: number; scale: number };
type WindowState = {
  id: DesktopApp;
  minimized: boolean;
  maximized: boolean;
  motion?: WindowMotion;
  target?: DockTarget;
};

function isVisible(entry: WindowState) {
  return !entry.minimized && entry.motion !== 'closing' && entry.motion !== 'minimizing';
}

function findApp(event: React.MouseEvent<HTMLButtonElement>) {
  return desktopApps.find((item) => item.id === event.currentTarget.dataset.app);
}

function getDockTarget(id: DesktopApp): DockTarget | undefined {
  const window = document.getElementById(`window-${id}`)?.getBoundingClientRect();
  const dock = document.getElementById(`dock-${id}`)?.getBoundingClientRect();
  if (!window?.width || !dock?.width) return;
  return {
    x: dock.x + dock.width / 2 - window.x - window.width / 2,
    y: dock.y + dock.height / 2 - window.y - window.height / 2,
    scale: Math.min(dock.width / window.width, dock.height / window.height),
  };
}

function dismissDesktopMenu(event: PointerEvent) {
  if (!(event.target instanceof Element)) return;
  const menu = document.querySelector<HTMLDetailsElement>('.desktop-menu[open]');
  if (menu && !menu.contains(event.target)) menu.open = false;
}

function closeDesktopMenuOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return;
  const menu = document.querySelector<HTMLDetailsElement>('.desktop-menu[open]');
  if (!menu) return;
  menu.open = false;
  menu.querySelector('summary')?.focus();
  event.stopPropagation();
}

function listenForMenuDismissal() {
  document.addEventListener('pointerdown', dismissDesktopMenu);
  document.addEventListener('keydown', closeDesktopMenuOnEscape);
  return () => {
    document.removeEventListener('pointerdown', dismissDesktopMenu);
    document.removeEventListener('keydown', closeDesktopMenuOnEscape);
  };
}

function raise(windows: WindowState[], id: DesktopApp) {
  const selected = windows.find((entry) => entry.id === id);
  if (!selected || windows.at(-1) === selected) return windows;
  return [...windows.filter((entry) => entry !== selected), selected];
}

function focusElement(id: string) {
  requestAnimationFrame(() => document.getElementById(id)?.focus());
}

export function useDesktopWindow(initialApp?: DesktopApp) {
  const [windows, setWindows] = useState<WindowState[]>(() => initialApp
    ? [{ id: initialApp, minimized: false, maximized: false, motion: 'opening' }]
    : []);
  const [brightness, setBrightness] = useState(100);
  useEffect(listenForMenuDismissal, []);

  function changeBrightness(event: ChangeEvent<HTMLInputElement>) {
    setBrightness(event.currentTarget.valueAsNumber);
  }

  function openWindow(id: DesktopApp) {
    reactTo('folder');
    const menu = document.querySelector<HTMLDetailsElement>('.desktop-menu:has(.studio-menu)[open]');
    if (menu) menu.open = false;
    setWindows((current) => {
      const existing = current.find((entry) => entry.id === id);
      return [...current.filter((entry) => entry.id !== id), {
        id, minimized: false, maximized: existing?.maximized ?? false,
        motion: !existing || existing.motion === 'closing' ? 'opening'
          : existing.minimized || existing.motion === 'minimizing' ? 'restoring' : existing.motion,
        target: existing?.target,
      }];
    });
    focusElement(`title-${id}`);
  }

  function closeWindow(id: DesktopApp) {
    setWindows((current) => current.map((entry) => entry.id === id ? { ...entry, motion: 'closing' } : entry));
    focusElement(`dock-${id}`);
  }

  function minimizeWindow(id: DesktopApp) {
    const target = getDockTarget(id);
    setWindows((current) => current.map((entry) => entry.id === id ? { ...entry, motion: 'minimizing', target } : entry));
    focusElement(`dock-${id}`);
  }

  function finishMotion(id: DesktopApp, motion: WindowMotion) {
    setWindows((current) => {
      const entry = current.find((item) => item.id === id);
      if (entry?.motion !== motion) return current;
      if (motion === 'closing') return current.filter((item) => item.id !== id);
      return current.map((item) => item.id === id
        ? { ...item, motion: undefined, minimized: motion === 'minimizing' }
        : item);
    });
  }

  function maximizeWindow(id: DesktopApp) {
    setWindows((current) => raise(current.map((entry) => entry.id === id ? { ...entry, maximized: !entry.maximized } : entry), id));
  }

  function focusWindow(id: DesktopApp) {
    setWindows((current) => raise(current, id));
  }

  function launchWindow(event: React.MouseEvent<HTMLButtonElement>) {
    const app = findApp(event);
    if (app) openWindow(app.id);
  }

  const frontWindow = windows.findLast(isVisible)?.id;

  function activateDockApp(event: React.MouseEvent<HTMLButtonElement>) {
    const app = findApp(event);
    if (!app) return;
    if (frontWindow === app.id) minimizeWindow(app.id);
    else openWindow(app.id);
  }

  function showDesktop() {
    const targets = new Map(windows.filter(isVisible).map((entry) => [entry.id, getDockTarget(entry.id)]));
    setWindows((current) => current.map((entry) => targets.has(entry.id)
      ? { ...entry, motion: 'minimizing', target: targets.get(entry.id) }
      : entry));
  }

  function clearDesktop() {
    openProjects();
    setWindows((current) => current.filter((entry) => !entry.minimized).map((entry) => ({
      ...entry, motion: 'closing',
    })));
  }

  return { windows, frontWindow, brightness, changeBrightness, launchWindow, activateDockApp, showDesktop,
    clearDesktop, openWindow, closeWindow, minimizeWindow, maximizeWindow, focusWindow, finishMotion };
}
