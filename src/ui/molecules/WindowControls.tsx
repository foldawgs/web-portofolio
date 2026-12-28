import { Button } from '../atoms/Button';

type Props = {
  maximized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
};

export function WindowControls({ maximized, onClose, onMinimize, onMaximize }: Props) {
  return <div className="window-controls" aria-label="Window controls">
    <Button variant="ghost" className="window-control window-control--close" aria-label="Close window" onClick={onClose}>
      <span aria-hidden="true">×</span>
    </Button>
    <Button variant="ghost" className="window-control window-control--minimize" aria-label="Minimize window" onClick={onMinimize}>
      <span aria-hidden="true">−</span>
    </Button>
    <Button variant="ghost" className="window-control window-control--expand" aria-label={maximized ? 'Restore window size' : 'Maximize window'} onClick={onMaximize}>
      <span aria-hidden="true">{maximized ? '↘' : '↗'}</span>
    </Button>
  </div>;
}
