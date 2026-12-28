import {
  BoxGeometry, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D,
  PlaneGeometry, type Material, type Texture,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const displayWidth = 4.3;
export const displayHeight = 2.42;

export function block(
  parent: Object3D,
  name: string,
  size: [number, number, number],
  position: [number, number, number],
  material: Material,
  radius = 0.04,
) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 2, radius) : new BoxGeometry(...size);
  const mesh = new Mesh(geometry, material);
  mesh.name = name;
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function makeLaptop(texture?: Texture) {
  const root = new Group();
  root.name = 'After Hours Laptop';
  const shell = new MeshStandardMaterial({ color: 0x454d56, metalness: 0.42, roughness: 0.38 });
  const trim = new MeshStandardMaterial({ color: 0x131820, roughness: 0.52, metalness: 0.18 });
  const keys = new MeshStandardMaterial({ color: 0x222731, roughness: 0.68 });
  const trackpad = new MeshStandardMaterial({ color: 0x373f4a, metalness: 0.25, roughness: 0.54 });
  const led = new MeshBasicMaterial({ color: 0x93f5ce });

  block(root, 'Base', [4.66, 0.18, 3.12], [0, 0.138, 0], shell, 0.09);
  block(root, 'Underside', [4.57, 0.04, 3.02], [0, 0.054, 0], trim);
  block(root, 'Hinge', [3.94, 0.18, 0.23], [0, 0.245, -1.39], trim, 0.08);
  block(root, 'Keyboard tray', [3.88, 0.025, 1.49], [0, 0.233, -0.47], trim, 0.07);
  const keyShape = new RoundedBoxGeometry(1, 0.05, 0.21, 2, 0.023);
  for (let row = 0; row < 5; row++) {
    const layout = row === 4 ? [1.1, 1, 1, 5.3, 1, 1, 1.1] : Array<number>(13).fill(1);
    let x = -1.83;
    for (const width of layout) {
      const pitch = 3.66 * width / (row === 4 ? 11.5 : 13);
      const key = new Mesh(keyShape, keys);
      key.scale.x = pitch - 0.025;
      key.position.set(x + pitch / 2, 0.253, -1.03 + row * 0.275);
      key.castShadow = true;
      key.receiveShadow = true;
      root.add(key);
      x += pitch;
    }
  }

  block(root, 'Trackpad inset', [1.62, 0.012, 0.86], [0, 0.234, 0.94], trim);
  block(root, 'Trackpad', [1.55, 0.016, 0.79], [0, 0.24, 0.94], trackpad);
  const power = block(root, 'PowerButton', [0.22, 0.035, 0.18], [2.08, 0.246, -1.04], keys);
  block(root, 'PowerLight', [0.09, 0.008, 0.023], [2.08, 0.268, -1.04], led, 0.005);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      block(root, 'Speaker slot', [0.12, 0.005, 0.021], [side * 2.08, 0.233, -0.75 + 0.081 * i], trim, 0);
    }
  }
  for (const x of [-2, 2]) {
    for (const z of [-1.18, 1.18]) {
      block(root, 'Rubber foot', [0.22, 0.05, 0.22], [x, 0.027, z], trim);
    }
  }
  block(root, 'USB port', [0.012, 0.054, 0.22], [-2.326, 0.14, -0.5], trim, 0.018);
  block(root, 'Status indicator', [0.08, 0.022, 0.006], [1.78, 0.11, 1.561], led, 0.002);

  const lid = new Group();
  lid.name = 'LidHinge';
  lid.position.set(0, 0.227, -1.39);
  lid.rotation.x = -0.16;
  root.add(lid);
  block(lid, 'Display housing', [4.63, 2.78, 0.16], [0, 1.39, 0], shell, 0.078);
  block(lid, 'Display bezel', [4.48, 2.62, 0.045], [0, 1.405, 0.079], trim, 0.04);
  block(lid, 'Camera', [0.072, 0.025, 0.009], [0, 2.674, 0.104], trackpad, 0.008);
  const display = new Mesh(new PlaneGeometry(displayWidth, displayHeight),
    new MeshBasicMaterial({ map: texture ?? null, toneMapped: false }));
  display.name = 'DisplaySurface';
  display.position.set(0, 1.408, 0.106);
  lid.add(display);
  return { root, display, power };
}
