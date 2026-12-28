import type { AnimationEvent, CSSProperties, ReactNode } from 'react';
import { useWindowDrag } from '../../features/portfolio/useWindowDrag';
import type { DesktopApp, WindowMotion } from '../../features/portfolio/useDesktopWindow';
import { Button } from '../atoms/Button';
import { WindowControls } from '../molecules/WindowControls';

type Props = {
  id: DesktopApp;
  title: string;
  initial: { x: number; y: number };
  order: number;
  visible: boolean;
  maximized: boolean;
  motion?: WindowMotion;
  target?: { x: number; y: number; scale: number };
  onClose: (id: DesktopApp) => void;
  onMinimize: (id: DesktopApp) => void;
  onMaximize: (id: DesktopApp) => void;
  onActivate: (id: DesktopApp) => void;
  onMotionEnd: (id: DesktopApp, motion: WindowMotion) => void;
  children: ReactNode;
};

function useWindowControls({ id, initial, maximized, motion, onClose, onMinimize, onMaximize, onActivate, onMotionEnd }: Props) {
  function finishAnimation(event: AnimationEvent<HTMLElement>) {
    if (motion && event.target === event.currentTarget && event.animationName === `window-${motion}`) onMotionEnd(id, motion);
  }

  return {
    drag: useWindowDrag(!maximized, initial),
    finishAnimation,
    activate: onActivate.bind(null, id),
    close: onClose.bind(null, id),
    minimize: onMinimize.bind(null, id),
    maximize: onMaximize.bind(null, id),
  };
}

export function DesktopWindow(props: Props) {
  const { id, title, order, visible, maximized, motion, target, children } = props;
  const { drag, activate, close, minimize, maximize, finishAnimation } = useWindowControls(props);
  const style = {
    '--window-x': `${drag.position.x}px`, '--window-y': `${drag.position.y}px`,
    '--dock-x': `${target?.x ?? 0}px`, '--dock-y': target ? `${target.y}px` : '38px',
    '--dock-scale': target?.scale ?? 0.56, zIndex: order + 1,
  } as CSSProperties;
  return <section id={`window-${id}`} className={`desktop-window desktop-window--${id} desktop-window--${maximized ? 'maximized' : 'normal'}${drag.dragging ? ' desktop-window--dragging' : ''}`}
    style={style} hidden={!visible} data-motion={motion} inert={motion === 'closing' || motion === 'minimizing'}
    aria-labelledby={`title-${id}`} onAnimationEnd={finishAnimation} onPointerDownCapture={activate} onFocusCapture={activate}>
    <div className="window-titlebar" onPointerDown={drag.startDrag} onPointerMove={drag.moveDrag}
      onPointerUp={drag.endDrag} onPointerCancel={drag.endDrag} onLostPointerCapture={drag.endDrag}>
      <WindowControls maximized={maximized} onClose={close} onMinimize={minimize} onMaximize={maximize} />
      <Button variant="ghost" id={`title-${id}`} className="window-grip" onKeyDown={drag.moveWithKeyboard}
        title="Drag to move, or use the arrow keys" aria-disabled={maximized}>{title}</Button>
    </div>
    <div className="panel-body" tabIndex={0} role="region" aria-label={`${title} content`}>{children}</div>
  </section>;
}
