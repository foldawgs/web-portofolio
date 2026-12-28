import { experience } from '../../features/portfolio/content';
import { Badge } from '../atoms/Badge';

function renderHighlight(highlight: string) {
  return <li key={highlight}>{highlight}</li>;
}

function renderRole(role: (typeof experience.roles)[number]) {
  return <li className="experience-entry" key={role.title}>
    <div className="experience-role">
      <div><h3>{role.title}</h3><p>{role.organization}</p></div>
      <p className="experience-period">{role.period}</p>
    </div>
    <ul>{role.highlights.slice(0, 2).map(renderHighlight)}</ul>
  </li>;
}

function renderSkill(skill: string) {
  return <li key={skill}><Badge variant="outline">{skill}</Badge></li>;
}

function renderEducation(entry: (typeof experience.education)[number]) {
  return <li className="experience-education-entry" key={entry.title}>
    <h3>{entry.title}</h3>
    <p>{entry.organization} · {entry.period}</p>
  </li>;
}

export function ExperiencePanel() {
  return <article className="experience-content">
    <header className="panel-heading">
      {experience.isSample && <span className="sample-label">Sample entries</span>}
      <h1>Experience</h1>
    </header>
    <div className="experience-layout">
      <section aria-labelledby="experience-work">
        <h2 id="experience-work">Work history</h2>
        <ol className="experience-list experience-timeline">{experience.roles.map(renderRole)}</ol>
      </section>
      <aside className="experience-sidebar">
        <section aria-labelledby="experience-skills">
          <h2 id="experience-skills">Skills</h2>
          <ul className="tools">{experience.skills.map(renderSkill)}</ul>
        </section>
        <section aria-labelledby="experience-education">
          <h2 id="experience-education">Education</h2>
          <ul className="experience-list">{experience.education.map(renderEducation)}</ul>
        </section>
      </aside>
    </div>
  </article>;
}
