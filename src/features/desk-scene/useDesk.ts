import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { openLaptop, sceneFailed, sceneReady, sceneSettled } from '../portfolio/navigation';
import type { DeskScene } from './DeskScene';
import type { Theme } from '../portfolio/theme';

export function useDesk(focused: boolean, enabled: boolean, active: boolean, theme: Theme) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<DeskScene | null>(null);
  const appearance = useRef({ active, theme });
  appearance.current = { active, theme };

  const initialize = useCallback(() => {
    if (!enabled) return;
    let active = true;
    async function load() {
      try {
        const { DeskScene } = await import('./DeskScene');
        if (!active || !host.current) return;
        const instance = await DeskScene.create(host.current, {
          open: openLaptop, settled: sceneSettled, failed: sceneFailed,
        });
        if (!active) {
          instance.dispose();
          return;
        }
        scene.current = instance;
        instance.setTheme(appearance.current.theme);
        instance.setActive(appearance.current.active);
        sceneReady();
      } catch {
        if (active) sceneFailed();
      }
    }
    void load();
    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [enabled]);

  const applyFocus = useCallback(() => {
    scene.current?.setFocused(focused);
  }, [focused]);

  const applyAppearance = useCallback(() => {
    scene.current?.setActive(active);
    scene.current?.setTheme(theme);
  }, [active, theme]);

  useEffect(initialize, [initialize]);
  useLayoutEffect(applyAppearance, [applyAppearance]);
  useEffect(applyFocus, [applyFocus]);
  return host;
}
