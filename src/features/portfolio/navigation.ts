import { useSyncExternalStore } from 'react';
import { projects, type Project } from './content';
import { reactTo } from './companion';

type Section = 'desktop' | 'projects' | 'about' | 'contact';
type Mode = 'desk' | 'opening' | 'screen' | 'closing' | 'direct';
type PortfolioState = {
  mode: Mode;
  section: Section;
  project?: Project;
  closingPanel?: boolean;
  scene: 'loading' | 'ready' | 'failed';
};

const listeners = new Set<() => void>();
let state: PortfolioState = { mode: 'desk', section: 'projects', scene: 'loading' };
let opener: HTMLElement | null = null;

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot() {
  return state;
}

function update(next: Partial<PortfolioState>) {
  state = { ...state, ...next };
  listeners.forEach(notify);
}

function notify(listener: () => void) {
  listener();
}

export function usePortfolio() {
  return useSyncExternalStore(subscribe, snapshot);
}

function focusPortfolio() {
  (document.getElementById('portfolio-title') ?? document.getElementById('profile-heading') ??
    document.getElementById('folder-projects'))?.focus();
}

function focusOpenLaptop() {
  (opener?.isConnected && opener !== document.body ? opener : document.getElementById('open-laptop'))?.focus();
}

function focusBackButton() {
  document.getElementById('back-to-desk')?.focus();
}

function showSection(section: Section) {
  if (state.project) history.replaceState(null, '', location.pathname + location.search);
  const mode = state.mode;
  if (mode === 'desk') opener = document.activeElement as HTMLElement | null;
  const nextMode = state.scene !== 'ready' || mode === 'direct'
    ? 'direct'
    : mode === 'desk' ? 'opening' : mode;
  update({ section, mode: nextMode, project: undefined });
  if (mode === 'desk' && nextMode === 'direct') requestAnimationFrame(focusPortfolio);
  if (nextMode === 'opening') requestAnimationFrame(focusBackButton);
}

export function openLaptop() { showSection('desktop'); }
export function openAbout() { showSection('about'); }
export function openContact() { showSection('contact'); }

export function openProjects() {
  showSection('projects');
}

export function selectProject(event: React.MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const project = projects.find((item) => item.slug === event.currentTarget.dataset.project);
  if (!project) return;
  event.preventDefault();
  openProject(project);
}

export function openProject(project: Project) {
  if (state.project?.slug !== project.slug) history.pushState(null, '', `#project/${project.slug}`);
  reactTo('project');
  update({ section: 'projects', project });
  requestAnimationFrame(focusPortfolio);
}

export function backToDesk() {
  const mode = state.mode;
  if (mode === 'desk' || mode === 'closing') return;
  if (state.project) history.replaceState(null, '', location.pathname + location.search);
  if (mode === 'screen' || mode === 'opening') {
    update({ mode: 'closing', closingPanel: mode === 'screen' });
  } else {
    update({ mode: 'desk', project: undefined });
    requestAnimationFrame(focusOpenLaptop);
  }
}

export function sceneReady() { update({ scene: 'ready' }); }

export function sceneSettled(focused: boolean) {
  if (focused && state.mode === 'opening') {
    update({ mode: 'screen' });
    requestAnimationFrame(focusPortfolio);
  }
  if (!focused && state.mode === 'closing') {
    reactTo('return');
    update({ mode: 'desk', project: undefined, closingPanel: false });
    requestAnimationFrame(focusOpenLaptop);
  }
}

export function sceneFailed() {
  const focused = state.mode === 'opening' || state.mode === 'screen';
  const closing = state.mode === 'closing';
  update({ scene: 'failed', mode: focused ? 'direct' : closing ? 'desk' : state.mode });
  if (focused) requestAnimationFrame(focusPortfolio);
  if (closing) requestAnimationFrame(focusOpenLaptop);
}

function syncUrl() {
  const project = projects.find((item) => location.hash === `#project/${item.slug}`);
  if (project) {
    const mode = state.mode === 'desk' ? 'direct' : state.mode;
    update({ mode, section: 'projects', project });
  } else if (state.project) {
    update({ project: undefined });
  }
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || state.mode === 'desk' || state.mode === 'closing') return;
  if (state.project) {
    openProjects();
    requestAnimationFrame(focusPortfolio);
    return;
  }
  backToDesk();
}

let hiddenAt = 0;
function onVisibilityChange() {
  if (document.hidden) hiddenAt = Date.now();
  else if (hiddenAt && Date.now() - hiddenAt > 30000) reactTo('return');
}

syncUrl();
document.addEventListener('visibilitychange', onVisibilityChange);
window.addEventListener('hashchange', syncUrl);
window.addEventListener('keydown', onKeyDown);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('hashchange', syncUrl);
    window.removeEventListener('keydown', onKeyDown);
  });
}
