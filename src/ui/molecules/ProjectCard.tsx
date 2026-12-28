import { selectProject } from '../../features/portfolio/navigation';
import type { Project } from '../../features/portfolio/content';
import { Card, CardContent } from '../atoms/Card';
import { Badge } from '../atoms/Badge';

export function ProjectArtwork({ project }: { project: Project }) {
  return <div className={`project-art project-art--${project.slug}`} aria-hidden="true"><i /><i /><i /></div>;
}

function renderTag(tool: string) {
  return <li key={tool}><Badge variant="outline">{tool}</Badge></li>;
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card asChild className="project-card">
      <a href={`#project/${project.slug}`} data-project={project.slug} onClick={selectProject}>
        {project.screenshots?.[0]
          ? <img className="project-card-image" src={project.screenshots[0].url} alt={project.screenshots[0].alt} loading="lazy" />
          : <ProjectArtwork project={project} />}
        <CardContent className="project-card-copy">
          <span>{project.kind}</span>
          <h2><span className="case-folder-icon" aria-hidden="true" />{project.name} <span aria-hidden="true">↗</span></h2>
          <p>{project.summary}</p>
          <ul className="tools" aria-label="Project tags">{project.tools.slice(0, 3).map(renderTag)}</ul>
        </CardContent>
      </a>
    </Card>
  );
}
