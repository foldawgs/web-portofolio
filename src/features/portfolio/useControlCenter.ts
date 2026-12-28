import { useEffect, useRef, useState, type MouseEvent } from 'react';

function focusControlCenter() {
  document.querySelector<HTMLButtonElement>('#desktop-control-center button')?.focus();
}

export function useControlCenter() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement | null>(null);

  function toggle(event: MouseEvent<HTMLButtonElement>) {
    if (!open) {
      trigger.current = event.currentTarget;
      if (event.detail === 0) requestAnimationFrame(focusControlCenter);
    }
    setOpen((current) => !current);
  }

  useEffect(() => {
    if (!open) return;

    function handleOutsidePress(event: PointerEvent) {
      if (event.target instanceof Element && !event.target.closest('#control-center-anchor, #dock-settings')) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.stopPropagation();
      setOpen(false);
      trigger.current?.focus();
    }

    document.addEventListener('pointerdown', handleOutsidePress);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePress);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return { open, toggle };
}
