import type { MouseEventHandler } from 'react';
import { portfolioOwner } from '../../features/portfolio/content';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

type Props = {
  onProjects: MouseEventHandler<HTMLButtonElement>;
  onContact: MouseEventHandler<HTMLButtonElement>;
};

function renderSpecialty(specialty: string) {
  return <li key={specialty}><Badge variant="outline">{specialty}</Badge></li>;
}

export function ProfilePanel({ onProjects, onContact }: Props) {
  return <article className="profile-content">
    <header className="profile-hero panel-heading">
      <div className="profile-avatar" aria-hidden="true">
        {portfolioOwner.portraitUrl ? <img src={portfolioOwner.portraitUrl} alt="" /> : portfolioOwner.initials}
      </div>
      <div>
        {portfolioOwner.isSample && <span className="sample-label">Sample profile</span>}
        <h1 id="profile-heading" tabIndex={-1}>{portfolioOwner.name}</h1>
        <p>{portfolioOwner.role}</p>
      </div>
    </header>
    <p className="profile-bio">{portfolioOwner.bio}</p>
    <ul className="tools" aria-label="Specialties">{portfolioOwner.specialties.map(renderSpecialty)}</ul>
    <div className="profile-actions">
      <Button data-app="projects" onClick={onProjects}>View projects <span aria-hidden="true">↗</span></Button>
      <Button variant="outline" data-app="contact" onClick={onContact}>Contact</Button>
    </div>
  </article>;
}
