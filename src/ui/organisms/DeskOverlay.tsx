import { usePortfolio, openAbout, openContact, openLaptop, openProjects } from '../../features/portfolio/navigation';
import { Button } from '../atoms/Button';
import { Mark } from '../atoms/Mark';
import { portfolioOwner } from '../../features/portfolio/content';

export function DeskOverlay({ active }: { active: boolean }) {
  const { scene } = usePortfolio();
  return (
    <div className="desk-overlay" inert={!active}>
      <header className="desk-header">
        <div className="wordmark"><Mark /> After Hours</div>
        <nav aria-label="Portfolio">
          <Button variant="ghost" onClick={openProjects}>Projects</Button>
          <Button variant="ghost" onClick={openAbout}>Profile</Button>
          {(portfolioOwner.email || portfolioOwner.profileUrl) && <Button variant="ghost" onClick={openContact}>Contact</Button>}
        </nav>
      </header>
      <section className="intro">
        <h1>Work,<br /><em>up close.</em></h1>
        <div className="intro-actions">
          {scene === 'ready' && <Button id="open-laptop" onClick={openLaptop}>
            Open laptop <span aria-hidden="true">↗</span>
          </Button>}
          {scene === 'failed' && <Button id="open-laptop" onClick={openProjects}>View projects</Button>}
        </div>
      </section>
      <footer className="desk-footer">
        {scene === 'ready' && <span><b aria-hidden="true">↔</b> Drag to orbit</span>}
        {scene === 'loading' && <span role="status">Loading 3D desk</span>}
      </footer>
    </div>
  );
}
