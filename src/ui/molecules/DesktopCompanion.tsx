import { useCompanion } from '../../features/portfolio/companion';

export function DesktopCompanion() {
  const reaction = useCompanion();
  return <span className="desktop-companion" data-reaction={reaction ?? undefined} aria-hidden="true"><i /><i /></span>;
}
