import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Theme } from '../portfolio/theme';
import { companionIsHappy } from '../portfolio/companion';
import { jammingAmount, restingAmount } from './interaction';

type Look = { x: number; y: number };

function drawPortfolio(context: CanvasRenderingContext2D, theme: Theme) {
  const light = theme === 'light';
  const wallpaper = context.createLinearGradient(0, 80, 890, 540);
  wallpaper.addColorStop(0, light ? '#bdd9e9' : '#111928');
  wallpaper.addColorStop(0.6, light ? '#d9e6f6' : '#29385a');
  wallpaper.addColorStop(1, light ? '#c0a9f2' : '#633e79');
  context.fillStyle = wallpaper;
  context.fillRect(0, 0, 960, 540);
  context.fillStyle = light ? '#f5f2eb' : '#171e22';
  context.fillRect(0, 0, 960, 30);
  const ink = light ? '#243831' : '#e8f2ed';
  context.fillStyle = ink;
  context.font = 'bold 12px sans-serif';
  context.fillText('After Hours', 24, 20);
  const folders = ['Projects', 'Profile', 'Experience', 'Resume', 'Contact'];
  for (let i = 0; i < folders.length; i++) {
    const y = 55 + i * 51;
    context.fillStyle = '#8bd8f1';
    context.fillRect(900, y - 3, 13, 5);
    context.fillStyle = '#64b4ea';
    context.beginPath();
    context.roundRect(900, y, 27, 18, 3);
    context.fill();
    context.fillStyle = ink;
    context.fillText(folders[i], 892, y + 33);
  }
  context.fillStyle = light ? '#aebcdb' : '#526382';
  context.beginPath();
  context.roundRect(366, 493, 228, 39, 12);
  context.fill();
  const dock = ['#d8e4fb', '#97dff3', '#c8b1f3', '#e8bb96', '#a7ddb2', '#f6b9d4', '#273347', '#c0cad6', '#e4f0ee'];
  for (let i = 0; i < dock.length; i++) {
    context.fillStyle = dock[i];
    context.fillRect(374 + 24 * i, 502, 20, 22);
  }
}

function drawMusicNote(context: CanvasRenderingContext2D, x: number, y: number, scale: number, tilt: number) {
  context.save();
  context.translate(x, y);
  context.rotate(tilt);
  context.scale(scale, scale);
  context.beginPath();
  context.ellipse(-8, 16, 11, 7, -0.31, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.moveTo(1, 15);
  context.lineTo(1, -23);
  context.quadraticCurveTo(5, -12, 17, -8);
  context.stroke();
  context.restore();
}

function drawSmile(context: CanvasRenderingContext2D, time: number, amount: number, jam: boolean) {
  const bounce = jam ? Math.sin(time * 9) * 12 : 0;
  const tilt = jam ? Math.sin(time * 4.5) * 0.13 : 0;
  context.save();
  context.globalAlpha = amount;
  context.strokeStyle = context.fillStyle;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  if (jam) {
    drawMusicNote(context, 310, 247 + Math.cos(time * 9) * 17, 1.04, -0.24 + tilt);
    drawMusicNote(context, 651, 217 + Math.sin(time * 9) * 17, 1.18, 0.24 - tilt);
  }
  context.translate(480, 238 + bounce);
  context.rotate(tilt);
  context.lineWidth = 14;
  for (const x of [-60, 60]) {
    context.beginPath();
    context.moveTo(x - 23, 4);
    context.quadraticCurveTo(x, -43, x + 23, 4);
    context.stroke();
  }
  context.lineWidth = 10;
  context.beginPath();
  context.moveTo(-28, 28);
  context.quadraticCurveTo(0, 63, 28, 28);
  context.stroke();
  context.restore();
}

function drawIdle(context: CanvasRenderingContext2D, time: number, look: Look, theme: Theme, still: boolean) {
  const light = theme === 'light';
  const background = context.createRadialGradient(475, 256, 12, 475, 256, 575);
  background.addColorStop(0, light ? '#d2e6dc' : '#1d4439');
  background.addColorStop(1, light ? '#91afaa' : '#09171e');
  context.fillStyle = background;
  context.fillRect(0, 0, 960, 540);
  context.strokeStyle = light ? '#204d411a' : '#a3e6cd1c';
  for (let x = 15; x < 960; x += 36) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, 540);
    context.stroke();
  }
  for (let y = 17; y < 540; y += 36) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(960, y);
    context.stroke();
  }

  const phase = (time + 0.6) % 5.2;
  const blink = still ? 1 : 1 - Math.max(0, 1 - Math.abs(phase - 4.3) / 0.14) * 0.93;
  const happy = !still && companionIsHappy();
  const rest = still || happy ? 0 : restingAmount(time);
  const jam = still || happy ? 0 : jammingAmount(time);
  const smile = happy ? 1 : jam;
  const x = still ? 0 : (look.x * 29 + Math.sin(time * 1.15) * 11) * (1 - rest);
  const y = still ? 0 : (look.y * 18 + Math.sin(time * 1.8) * 5) * (1 - rest) + rest * 18;
  const eyeHeight = 105 * blink * (1 - rest) + rest * (12 + Math.sin(time * 2) * 3);
  context.strokeStyle = light ? '#326f6059' : '#90d9bb58';
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(480, 246, 230, 107, -0.34, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = light ? '#215a4d' : '#beffe5';
  context.shadowColor = light ? '#6ebba5' : '#70eabd';
  context.shadowBlur = light ? 10 : 24;
  context.globalAlpha = 1 - smile;
  for (const center of [418, 542]) {
    context.beginPath();
    context.roundRect(center + x - 27, 239 + y - eyeHeight / 2, 54, eyeHeight, Math.min(25, eyeHeight / 2));
    context.fill();
  }
  context.globalAlpha = 1;
  if (smile > 0) {
    context.lineWidth = 4;
    drawSmile(context, time, smile, jam > 0);
  }
  context.shadowBlur = 0;
  if (rest > 0) {
    context.save();
    context.globalAlpha = rest;
    context.font = 'bold 32px sans-serif';
    context.fillText('z', 622 + Math.sin(time) * 4, 201 - (time % 2) * 17);
    context.font = 'bold 22px sans-serif';
    context.fillText('z', 651, 168 - (time % 2) * 13);
    context.restore();
  }
  context.textAlign = 'center';
  context.fillStyle = light ? '#174439' : '#e3faef';
  context.font = 'bold 29px sans-serif';
  context.fillText('After Hours', 480, 388);
  context.font = '17px monospace';
  context.fillText('OPEN PORTFOLIO  ↗', 480, 423);
  context.textAlign = 'start';
}

export function createScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const context = canvas.getContext('2d')!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;

  function paint(time: number, look: Look, reveal: number, theme: Theme, still: boolean) {
    if (reveal < 1) drawIdle(context, time, look, theme, still);
    if (reveal > 0) {
      context.globalAlpha = reveal;
      drawPortfolio(context, theme);
      context.globalAlpha = 1;
    }
    texture.needsUpdate = true;
  }

  paint(0, { x: 0, y: 0 }, 0, 'dark', true);
  return { texture, paint };
}
