import { selectProject } from '../../features/portfolio/navigation';
import type { Project } from '../../features/portfolio/content';
import { Card, CardContent } from '../atoms/Card';

export function ProjectArtwork({ project }: { project: Project }) {
  return <div className={`project-art project-art--${project.slug}`} aria-hidden="true"><i /><i /><i /></div>;
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Card asChild className="project-card">
      <a href={`#project/${project.slug}`} data-project={project.slug} onClick={selectProject}>
        <ProjectArtwork project={project} />
        <CardContent className="project-card-copy">
          <span>{project.kind}</span>
          <h2><span className="case-folder-icon" aria-hidden="true" />{project.name} <span aria-hidden="true">↗</span></h2>
          <p>{project.summary}</p>
        </CardContent>
      </a>
    </Card>
  );
}
