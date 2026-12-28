import { useEffect, useState, type ChangeEvent } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { Button } from '../atoms/Button';
import type { MouseEvent } from 'react';

const clockFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

function localClock() {
  const now = new Date();
  return `${dateFormat.format(now)}  ${clockFormat.format(now)}`;
}

function useDesktopClock() {
  const [clock, setClock] = useState(localClock);

  useEffect(() => {
    function updateClock() {
      setClock(localClock());
    }
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return clock;
}

type Props = {
  brightness: number;
  onBrightness: (event: ChangeEvent<HTMLInputElement>) => void;
  controlCenterOpen: boolean;
  onToggleControlCenter: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function DesktopStatus({ brightness, onBrightness, controlCenterOpen, onToggleControlCenter }: Props) {
  const clock = useDesktopClock();
  return <div className="desktop-status">
    <div id="control-center-anchor" className="desktop-menu">
      <Button variant="ghost" className="desktop-summary control-center-trigger" aria-label="Control Center"
        title="Control Center" aria-controls="desktop-control-center" aria-expanded={controlCenterOpen}
        onClick={onToggleControlCenter}>
        <span className="control-center-icon" aria-hidden="true"><i /><i /></span>
      </Button>
      <div id="desktop-control-center" className="control-center" data-open={controlCenterOpen}
        role="group" aria-label="Control Center settings" inert={!controlCenterOpen}>
        <div className="control-center-row"><span>Appearance</span><ThemeToggle compact /></div>
        <label className="display-control">
          Display
          <input aria-label="Display brightness" type="range" min="40" max="100" value={brightness} onChange={onBrightness} />
        </label>
      </div>
    </div>
    <span className="desktop-clock">{clock}</span>
  </div>;
}
