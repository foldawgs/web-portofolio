import { useState, type AnimationEvent, type CSSProperties } from 'react';
import { projects, type Project } from '../../features/portfolio/content';
import { openContact, openProjects, usePortfolio } from '../../features/portfolio/navigation';
import { desktopApps, useDesktopWindow } from '../../features/portfolio/useDesktopWindow';
import { Button } from '../atoms/Button';
import { Badge } from '../atoms/Badge';
import { Mark } from '../atoms/Mark';
import { ProjectArtwork, ProjectCard } from '../molecules/ProjectCard';
import { DesktopWindow } from './DesktopWindow';
import { PortfolioTerminal } from './PortfolioTerminal';
import { DesktopStatus } from '../molecules/DesktopStatus';
import { useControlCenter } from '../../features/portfolio/useControlCenter';
import { ExperiencePanel } from './ExperiencePanel';
import { ProfilePanel } from './ProfilePanel';
import { DesktopAppTile } from '../atoms/DesktopIcon';
import { ContactPanel } from './ContactPanel';
import { DesktopSearch } from './DesktopSearch';
import { DesktopCompanion } from '../molecules/DesktopCompanion';
import resumeUrl from '../../assets/resume-template.pdf?url';
import resumePreview from '../../assets/resume-preview.webp';



function renderProject(project: Project) {
  return <ProjectCard key={project.slug} project={project} />;
}

function renderTool(tool: string) {
  return <li key={tool}><Badge variant="outline">{tool}</Badge></li>;
}

function renderScreenshot(image: NonNullable<Project['screenshots']>[number]) {
  return <img key={image.url} src={image.url} alt={image.alt} loading="lazy" />;
}

function ProjectDetail({ project }: { project: Project }) {
  return (
    <article className="project-detail">
      <div>
        <Button variant="ghost" onClick={openProjects} className="detail-back">← All projects</Button>
        {project.isSample && <span className="sample-label">Sample case study</span>}
        <h1 id="portfolio-title" tabIndex={-1}>{project.name}</h1>
        <p>{project.detail}</p>
        <ul className="tools" aria-label="Disciplines">{project.tools.map(renderTool)}</ul>
        <div className="panel-links">
          {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live project ↗</a>}
          {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noopener noreferrer">Source ↗</a>}
        </div>
      </div>
      <figure className="case-preview">
        {project.screenshots?.length
          ? project.screenshots.map(renderScreenshot)
          : <><ProjectArtwork project={project} /><figcaption>Screenshot placeholder</figcaption></>}
      </figure>
      <section className="case-notes" aria-label="Case study">
        <dl>
          <div><dt>My role</dt><dd>{project.role}</dd></div>
          <div><dt>Key decisions</dt><dd>{project.decisions}</dd></div>
          <div><dt>Outcome</dt><dd>{project.outcome}</dd></div>
        </dl>
      </section>
    </article>
  );
}

function Projects() {
  return (
    <>
      <div className="panel-heading">
        <h1 id="portfolio-title" tabIndex={-1}>Selected work</h1>
      </div>
      <div className="project-grid">{projects.map(renderProject)}</div>
    </>
  );
}

function focusProjectHeading() {
  document.getElementById('portfolio-title')?.focus();
}

function useProjectTransition(project: Project | undefined) {
  const [shown, show] = useState(project);
  const leaving = shown?.slug !== project?.slug;
  function finishExit(event: AnimationEvent<HTMLDivElement>) {
    if (!leaving || event.target !== event.currentTarget || event.animationName !== 'project-view-exit') return;
    show(project);
    requestAnimationFrame(focusProjectHeading);
  }
  return { shown, leaving, finishExit };
}

function ProjectWindowContent({ project }: { project?: Project }) {
  const { shown, leaving, finishExit } = useProjectTransition(project);
  return <div key={shown?.slug ?? 'projects'} className="project-window-view" data-exiting={leaving ? '' : undefined}
    data-view={shown ? 'detail' : 'list'} inert={leaving} onAnimationEnd={finishExit}>
    {shown ? <ProjectDetail project={shown} /> : <Projects />}
  </div>;
}

function Resume() {
  return <article className="resume-content">
    <figure className="resume-preview">
      <img src={resumePreview} alt="First page of the fillable resume template" width="408" height="528" />
    </figure>
    <div className="panel-heading">
      <span className="sample-label">Fillable template · 1 page</span>
      <h1>Resume</h1>
      <p>A one-page summary of experience, selected projects, and skills.</p>
      <Button asChild>
        <a href={resumeUrl} download="after-hours-resume-template.pdf">Download PDF <span aria-hidden="true">↓</span></a>
      </Button>
    </div>
  </article>;
}

type App = (typeof desktopApps)[number];
type Desktop = ReturnType<typeof useDesktopWindow>;

function renderFolder(launchWindow: Desktop['launchWindow'], app: App) {
  if (app.id === 'terminal') return null;
  return <Button key={app.id} variant="ghost" className="desktop-folder" id={`folder-${app.id}`}
    data-app={app.id} onClick={launchWindow}>
    <DesktopAppTile icon={app.icon} />
    <span>{app.label}</span>
  </Button>;
}

function renderDockApp(desktop: Desktop, app: App) {
  const window = desktop.windows.find((entry) => entry.id === app.id);
  const action = desktop.frontWindow === app.id ? 'Minimize' : window?.minimized ? 'Restore' : 'Open';
  return <Button key={app.id} id={`dock-${app.id}`} variant="ghost" className={`dock-item dock-item--${app.id}`}
    data-app={app.id} data-active={window ? '' : undefined} data-tooltip={app.label} onClick={desktop.activateDockApp}
    aria-label={`${action} ${app.label}`}>
    <DesktopAppTile icon={app.icon} />
  </Button>;
}

function renderWindow(desktop: Desktop, project: Project | undefined, app: App) {
  const order = desktop.windows.findIndex((entry) => entry.id === app.id);
  const window = desktop.windows[order];
  if (!window) return null;
  return <DesktopWindow key={app.id} id={app.id} title={app.label} initial={app} order={order}
    visible={!window.minimized} maximized={window.maximized} motion={window.motion} target={window.target}
    onMotionEnd={desktop.finishMotion} onActivate={desktop.focusWindow}
    onClose={desktop.closeWindow} onMinimize={desktop.minimizeWindow} onMaximize={desktop.maximizeWindow}>
    {app.id === 'projects' && <ProjectWindowContent project={project} />}
    {app.id === 'profile' && <ProfilePanel onProjects={desktop.launchWindow} onContact={desktop.launchWindow} />}
    {app.id === 'experience' && <ExperiencePanel />}
    {app.id === 'resume' && <Resume />}
    {app.id === 'contact' && <ContactPanel />}
    {app.id === 'terminal' && <PortfolioTerminal />}
  </DesktopWindow>;
}

function usePortfolioDesktop() {
  const { section, project, mode } = usePortfolio();
  const desktop = useDesktopWindow(section === 'projects' ? 'projects' :
    section === 'contact' ? 'contact' : section === 'about' ? 'profile' : undefined);
  return {
    desktop,
    mode,
    folders: desktopApps.map(renderFolder.bind(null, desktop.launchWindow)),
    dock: desktopApps.map(renderDockApp.bind(null, desktop)),
    windows: desktopApps.map(renderWindow.bind(null, desktop, project)),
  };
}

export function PortfolioPanel() {
  const { desktop, mode, folders, dock, windows } = usePortfolioDesktop();
  const controlCenter = useControlCenter();
  const style = { '--display-dim': (100 - desktop.brightness) / 115 } as CSSProperties;
  return (
    <main className={`portfolio-panel portfolio-panel--${mode}`} style={style} aria-label="After Hours desktop" inert={mode === 'closing'}>
      <header className="panel-header">
        <nav aria-label="Desktop menu">
          <details className="desktop-menu" name="desktop-menu">
            <summary className="desktop-summary" aria-label="After Hours menu" title="After Hours"><Mark /></summary>
            <div className="studio-menu">
              <Button variant="ghost" data-app="profile" onClick={desktop.launchWindow}>Profile</Button>
              <Button variant="ghost" data-app="projects" onClick={desktop.launchWindow}>Projects</Button>
              <Button variant="ghost" data-app="experience" onClick={desktop.launchWindow}>Experience</Button>
              <Button variant="ghost" data-app="resume" onClick={desktop.launchWindow}>Resume</Button>
              <Button variant="ghost" data-app="contact" onClick={desktop.launchWindow}>Contact</Button>
              <Button variant="ghost" data-app="terminal" onClick={desktop.launchWindow}>Terminal</Button>
            </div>
          </details>
          <span className="desktop-menu-brand">After Hours</span>
          <DesktopCompanion />
        </nav>
        <div className="desktop-status">
          <DesktopSearch onOpen={desktop.openWindow} enabled={mode === 'screen'} />
          <DesktopStatus brightness={desktop.brightness} onBrightness={desktop.changeBrightness}
            controlCenterOpen={controlCenter.open} onToggleControlCenter={controlCenter.toggle} />
        </div>
      </header>
      <div className="desktop-workspace">
        <nav className="desktop-folders" aria-label="Portfolio folders">{folders}</nav>
        {windows}
      </div>
      <nav className="desktop-dock" aria-label="Desktop dock">
        <Button id="dock-desktop" variant="ghost" className="dock-item dock-item--desktop" data-tooltip="Show Desktop"
          aria-label="Show Desktop" onClick={desktop.showDesktop}><DesktopAppTile icon="finder" /></Button>
        {dock}
        <Button id="dock-settings" variant="ghost" className="dock-item dock-item--settings" data-tooltip="Settings"
          aria-label="Settings" aria-controls="desktop-control-center" aria-expanded={controlCenter.open}
          onClick={controlCenter.toggle}><DesktopAppTile icon="settings" /></Button>
        <Button id="dock-trash" variant="ghost" className="dock-item dock-item--trash" data-tooltip="Trash · Clear Desktop"
          aria-label="Trash: Clear Desktop" onClick={desktop.clearDesktop}><DesktopAppTile icon="trash" /></Button>
      </nav>
    </main>
  );
}

export function DirectPortfolio() {
  const { section, project } = usePortfolio();
  return <main className="direct-portfolio" aria-label="After Hours portfolio">
    <header className="direct-portfolio-header">
      <span className="wordmark"><Mark /> After Hours</span>
      <Button variant="outline" onClick={openProjects}>Projects</Button>
    </header>
    <div className="panel-body">
      {section === 'contact' ? <ContactPanel /> : section === 'about'
        ? <ProfilePanel onProjects={openProjects} onContact={openContact} />
        : project ? <ProjectDetail project={project} /> : <Projects />}
    </div>
  </main>;
}
