import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { experience, projects, type Project } from '../../features/portfolio/content';
import { openProject } from '../../features/portfolio/navigation';
import { desktopApps, type DesktopApp } from '../../features/portfolio/useDesktopWindow';
import { Button } from '../atoms/Button';
import { DesktopIcon } from '../atoms/DesktopIcon';

type Result = { key: string; title: string; kind: string; app: DesktopApp; keywords: string; project?: Project };

const index: Result[] = [
  ...desktopApps.map((app): Result => ({
    key: app.id, title: app.label, kind: 'Desktop app', app: app.id,
    keywords: app.id === 'resume' ? 'cv pdf download' : app.id === 'contact' ? 'email availability' : '',
  })),
  ...projects.map((project): Result => ({
    key: project.slug, title: project.name, kind: 'Project', app: 'projects',
    keywords: [project.kind, project.detail, ...project.tools].join(' '), project,
  })),
  ...experience.skills.map((skill): Result => ({
    key: skill, title: skill, kind: 'Skill · Experience', app: 'experience', keywords: 'skills',
  })),
];

function useDesktopSearch(onOpen: (id: DesktopApp) => void, enabled: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = index.filter((item) => {
    const text = `${item.title} ${item.kind} ${item.keywords}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  }).slice(0, 9);

  function openSearch() {
    if (!dialog.current?.open) dialog.current?.showModal();
    setQuery('');
    setSelected(0);
    input.current?.focus();
  }

  useEffect(() => {
    if (!enabled) return;
    function shortcut(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, [enabled]);

  function changeQuery(event: ChangeEvent<HTMLInputElement>) {
    setQuery(event.currentTarget.value);
    setSelected(0);
  }

  function activate(index: number) {
    const result = results[index];
    if (!result) return;
    dialog.current?.close();
    onOpen(result.app);
    if (result.project) openProject(result.project);
  }

  function chooseResult(event: MouseEvent<HTMLButtonElement>) {
    activate(Number(event.currentTarget.dataset.index));
  }

  function dismissFromBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      event.currentTarget.close();
    }
  }

  function handleKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dialog.current?.close();
      return;
    }
    if (event.target !== input.current || !results.length) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      activate(selected);
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const change = event.key === 'ArrowDown' ? 1 : -1;
      setSelected((selected + change + results.length) % results.length);
    }
  }

  return { dialog, input, query, selected, results, openSearch, changeQuery, chooseResult, handleKeys, dismissFromBackdrop };
}

function renderResult(search: ReturnType<typeof useDesktopSearch>, result: Result, index: number) {
  return <li key={result.key}><Button variant="ghost" className="desktop-search-result" data-index={index}
    data-selected={search.selected === index ? '' : undefined} onClick={search.chooseResult}>
    <span>{result.title}</span><small>{result.kind}</small>
  </Button></li>;
}

export function DesktopSearch({ onOpen, enabled }: { onOpen: (id: DesktopApp) => void; enabled: boolean }) {
  const search = useDesktopSearch(onOpen, enabled);
  return <>
    <Button variant="ghost" className="desktop-search-button" onClick={search.openSearch} aria-label="Search desktop"
      title="Search desktop (Ctrl+K or Command+K)"><DesktopIcon icon="search" /></Button>
    <dialog className="desktop-search" aria-label="Search portfolio" ref={search.dialog}
      onKeyDown={search.handleKeys} onClick={search.dismissFromBackdrop}>
      <input ref={search.input} value={search.query} onChange={search.changeQuery} aria-label="Search projects, skills, and apps"
        placeholder="Search projects, skills, and apps" autoComplete="off" />
      {search.results.length ? <ul>{search.results.map(renderResult.bind(null, search))}</ul> : <p>No matches.</p>}
    </dialog>
  </>;
}
