import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Points, PointsMaterial,
  Scene, Sprite, SpriteMaterial,
} from 'three';
import type { Theme } from '../portfolio/theme';

function radialTexture(size: number, mid: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const center = size / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.32, `rgba(255,255,255,${mid})`);
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
  return new CanvasTexture(canvas);
}

export function makeAtmosphere(scene: Scene) {
  const speck = radialTexture(32, 0.64);
  const vapor = radialTexture(128, 0.56);
  const seeds = new Float32Array(84 * 3);
  for (let i = 0; i < seeds.length; i += 3) {
    seeds[i] = 1.4 + Math.random() * 14 - 7;
    seeds[i + 1] = 0.2 + Math.random() * 5.1;
    seeds[i + 2] = Math.random() * 10.5 - 6.7;
  }
  const positions = new Float32BufferAttribute(seeds.slice(), 3);
  const geometry = new BufferGeometry().setAttribute('position', positions);
  const dustMaterial = new PointsMaterial({
    size: 0.066, map: speck, transparent: true, depthWrite: false, toneMapped: false,
  });
  const dust = new Points(geometry, dustMaterial);
  dust.frustumCulled = false;
  scene.add(dust);

  const coolMaterial = new SpriteMaterial({
    map: vapor, transparent: true, depthWrite: false, fog: false, toneMapped: false,
  });
  const warmMaterial = coolMaterial.clone();
  const cool = new Sprite(coolMaterial);
  cool.position.set(-1.7, 2.25, -5.8);
  cool.scale.set(14.5, 4.1, 1);
  const warm = new Sprite(warmMaterial);
  warm.position.set(3.7, 2.22, -4.8);
  warm.scale.set(8, 3.9, 1);
  scene.add(cool, warm);
  dust.renderOrder = 2;

  function setTheme(theme: Theme) {
    const light = theme === 'light';
    dustMaterial.color.setHex(light ? 0x397364 : 0xcef4e1);
    dustMaterial.opacity = light ? 0.51 : 0.72;
    coolMaterial.color.setHex(light ? 0xf7fffc : 0x537580);
    warmMaterial.color.setHex(light ? 0xfff2dc : 0xc29367);
    coolMaterial.opacity = light ? 0.42 : 0.31;
    warmMaterial.opacity = light ? 0.62 : 0.36;
  }

  function update(time: number) {
    for (let i = 0; i < positions.count; i++) {
      const index = i * 3;
      const phase = i * 1.73;
      positions.setXYZ(i,
        seeds[index] + Math.sin(time * 0.21 + phase) * 0.32,
        seeds[index + 1] + Math.sin(time * 0.39 + phase) * 0.18,
        seeds[index + 2] + Math.cos(time * 0.16 + phase) * 0.27);
    }
    positions.needsUpdate = true;
    cool.position.x = -1.7 + Math.sin(time * 0.19) * 0.7;
    warm.position.y = 2.22 + Math.sin(time * 0.23) * 0.18;
  }

  function dispose() {
    geometry.dispose();
    dustMaterial.dispose();
    coolMaterial.dispose();
    warmMaterial.dispose();
    speck.dispose();
    vapor.dispose();
  }

  return { setTheme, update, dispose };
}
