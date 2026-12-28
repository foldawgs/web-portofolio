import { useDesk } from '../../features/desk-scene/useDesk';
import { backToDesk, usePortfolio } from '../../features/portfolio/navigation';
import { useTheme } from '../../features/portfolio/theme';
import { Button } from '../atoms/Button';
import { ThemeToggle } from '../molecules/ThemeToggle';
import { DeskOverlay } from '../organisms/DeskOverlay';
import { DirectPortfolio, PortfolioPanel } from '../organisms/PortfolioPanel';

export function Workspace() {
  const { mode, scene, closingPanel } = usePortfolio();
  const theme = useTheme();
  const stage = useDesk(mode === 'screen' || mode === 'opening', mode !== 'direct' || scene === 'ready',
    mode !== 'direct', theme);
  return (
    <div className={`workspace workspace--${mode} workspace--${scene}`}>
      <div className="scene" ref={stage} aria-hidden="true" />
      <ThemeToggle />
      {mode !== 'direct' && <DeskOverlay active={mode === 'desk'} />}
      {mode !== 'desk' && mode !== 'closing' && <Button id="back-to-desk" className="back-to-desk" variant="outline" onClick={backToDesk}>
        <span aria-hidden="true">←</span> Back to scene
      </Button>}
      {mode === 'opening' && <div className="sr-only" role="status">Opening laptop</div>}
      {mode === 'closing' && <div className="sr-only" role="status">Returning to scene</div>}
      {(mode === 'screen' || (mode === 'closing' && closingPanel)) && <PortfolioPanel />}
      {mode === 'direct' && <DirectPortfolio />}
    </div>
  );
}
