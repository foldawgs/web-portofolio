type IconName = 'folder' | 'profile' | 'briefcase' | 'document' | 'mail' | 'terminal' | 'settings' | 'trash' | 'search' | 'finder';

const suppliedIcons = {
  finder: 'finder.webp',
  settings: 'settings.webp',
  trash: 'bin.webp',
  terminal: 'terminal.webp',
};

const paths = {
  folder: 'M3.5 7V5h6l2 2h9v12h-17zM3.5 9.5h17',
  profile: 'M15.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM4.5 20v-2a4 4 0 0 1 4-4h7a4 4 0 0 1 4 4v2',
  briefcase: 'M3 12h18M9 12v2m6-2v2M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  document: 'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  search: 'M15.3 15.3 20 20m-3-9.4a6.4 6.4 0 1 1-12.8 0 6.4 6.4 0 0 1 12.8 0Z',
};

export function DesktopIcon({ icon }: { icon: IconName }) {
  if (icon === 'finder' || icon === 'settings' || icon === 'trash' || icon === 'terminal') {
    return <img className="desktop-icon-image" src={`${import.meta.env.BASE_URL}${suppliedIcons[icon]}`} alt="" draggable={false} />;
  }
  return <svg className="desktop-icon" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[icon]} />
  </svg>;
}

export function DesktopAppTile({ icon }: { icon: IconName }) {
  return <span className={`desktop-app-tile desktop-app-tile--${icon}`}><DesktopIcon icon={icon} /></span>;
}
