import { useSyncExternalStore } from 'react';

type Reaction = 'folder' | 'project' | 'return';
let reaction: Reaction | null = null;
let timer: number | undefined;
const subscribers = new Set<() => void>();

function getReaction() { return reaction; }

function subscribe(callback: () => void) {
  subscribers.add(callback);
  return () => subscribers.delete(callback);
}

function clearReaction() {
  reaction = null;
  for (const callback of subscribers) callback();
}

export function reactTo(reactionType: Reaction) {
  reaction = reactionType;
  window.clearTimeout(timer);
  timer = window.setTimeout(clearReaction, 1600);
  for (const callback of subscribers) callback();
}

export function useCompanion() {
  return useSyncExternalStore(subscribe, getReaction);
}

export function companionIsHappy() { return reaction !== null; }
