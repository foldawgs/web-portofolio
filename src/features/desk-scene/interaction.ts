export const dragThreshold = 7;

export function isDrag(startX: number, startY: number, x: number, y: number) {
  return Math.hypot(x - startX, y - startY) >= dragThreshold;
}

export function constrainOrbit(azimuth: number, elevation: number) {
  return {
    azimuth: wrapAngle(azimuth),
    elevation: Math.max(-0.15, Math.min(0.22, elevation)),
  };
}

export function wrapAngle(angle: number) {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

export function easeCamera(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  return t * t * (3 - 2 * t);
}

export function restingAmount(time: number) {
  if (time < 30) return 0;
  const phase = time % 30;
  return easeCamera(phase / 0.7) * easeCamera((4.8 - phase) / 1.3);
}

export function jammingAmount(time: number) {
  const phase = time % 30;
  return easeCamera((phase - 13) / 0.7) * easeCamera((21 - phase) / 1.1);
}
