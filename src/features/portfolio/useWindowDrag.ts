import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

type Position = { x: number; y: number };
const origin: Position = { x: 0, y: 0 };

export function useWindowDrag(enabled: boolean, initial = origin) {
  const [position, setPosition] = useState(initial);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ pointer: number; x: number; y: number } | null>(null);

  function resetPosition() {
    setPosition(initial);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || event.button !== 0 || !(event.target instanceof Element) ||
      event.target.closest('.window-controls')) return;
    const bounds = event.currentTarget.closest('.desktop-window')?.getBoundingClientRect();
    const area = event.currentTarget.closest('.desktop-workspace')?.getBoundingClientRect();
    if (!bounds || !area) return;
    const x = bounds.left - area.left - (area.width - bounds.width) / 2;
    const y = bounds.top - area.top - (area.height - bounds.height) / 2;
    drag.current = { pointer: event.pointerId, x: event.clientX - x, y: event.clientY - y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return;
    const area = event.currentTarget.closest('.desktop-workspace')?.getBoundingClientRect();
    const bounds = event.currentTarget.closest('.desktop-window')?.getBoundingClientRect();
    if (!area || !bounds) return;
    const horizontal = Math.max(0, (area.width - bounds.width) / 2);
    const vertical = Math.max(0, (area.height - bounds.height) / 2);
    setPosition({
      x: Math.max(-horizontal, Math.min(horizontal, event.clientX - start.x)),
      y: Math.max(-vertical, Math.min(vertical, event.clientY - start.y)),
    });
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
  }

  function moveWithKeyboard(event: KeyboardEvent<HTMLButtonElement>) {
    if (!enabled) return;
    const step: Record<string, Position> = {
      ArrowLeft: { x: -12, y: 0 }, ArrowRight: { x: 12, y: 0 },
      ArrowUp: { x: 0, y: -12 }, ArrowDown: { x: 0, y: 12 },
    };
    if (event.key === 'Home') {
      event.preventDefault();
      resetPosition();
      return;
    }
    const delta = step[event.key];
    const title = event.currentTarget.getBoundingClientRect();
    const area = event.currentTarget.closest('.desktop-workspace')?.getBoundingClientRect();
    const bounds = event.currentTarget.closest('.desktop-window')?.getBoundingClientRect();
    if (!delta || !area || !bounds) return;
    event.preventDefault();
    const horizontal = Math.max(0, (area.width - bounds.width) / 2);
    const vertical = Math.max(0, (area.height - bounds.height) / 2);
    const x = title.left + title.width / 2 - (area.left + area.width / 2);
    const y = bounds.top - area.top - vertical;
    setPosition({
      x: Math.max(-horizontal, Math.min(horizontal, x + delta.x)),
      y: Math.max(-vertical, Math.min(vertical, y + delta.y)),
    });
  }

  return { position, dragging, resetPosition, startDrag, moveDrag, endDrag, moveWithKeyboard };
}
