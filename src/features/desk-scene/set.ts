import {
  Color, CylinderGeometry, DirectionalLight, Fog, HemisphereLight, Group, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, Scene,
} from 'three';
import type { Theme } from '../portfolio/theme';
import { block } from './laptop';

export function dressSet(scene: Scene) {
  const background = new Color();
  const fog = new Fog(background, 9, 27);
  scene.background = background;
  scene.fog = fog;

  const floorMaterial = new MeshStandardMaterial({ roughness: 0.91, metalness: 0 });
  const floor = new Mesh(new PlaneGeometry(160, 160), floorMaterial);
  floor.name = 'Matte studio floor';
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.004;
  floor.receiveShadow = true;
  scene.add(floor);

  const lamp = new Group();
  lamp.name = 'Studio lamp';
  lamp.position.set(3.55, 0, -1.07);
  scene.add(lamp);
  const metal = new MeshStandardMaterial({ color: 0x55463a, roughness: 0.45, metalness: 0.35 });
  const base = new Mesh(new CylinderGeometry(0.43, 0.49, 0.08, 32), metal);
  base.position.y = 0.045;
  base.castShadow = true;
  lamp.add(base);
  const pole = new Mesh(new CylinderGeometry(0.038, 0.047, 2.63, 16), metal);
  pole.position.y = 1.35;
  pole.castShadow = true;
  lamp.add(pole);
  const arm = block(lamp, 'Lamp arm', [0.54, 0.065, 0.07], [-0.24, 2.65, 0], metal);
  arm.rotation.z = 0.12;
  const shade = new Mesh(new CylinderGeometry(0.16, 0.38, 0.29, 32), metal);
  shade.position.set(-0.47, 2.54, 0);
  lamp.add(shade);
  const diffuser = new Mesh(new CylinderGeometry(0.35, 0.35, 0.017, 32),
    new MeshBasicMaterial({ color: 0xffdfae, toneMapped: false }));
  diffuser.position.set(-0.47, 2.395, 0);
  lamp.add(diffuser);

  const fill = new HemisphereLight(0xc5dcff, 0x65534c, 1.2);
  scene.add(fill);
  const key = new DirectionalLight(0xffd0a2, 2.1);
  key.position.set(3.4, 7.1, 2.9);
  key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -6, right: 6, bottom: -5, top: 5, near: 0.1, far: 17 });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 3.5;
  key.shadow.normalBias = 0.018;
  key.shadow.bias = -0.00015;
  scene.add(key);
  const rim = new DirectionalLight(0x8bbccf, 1.35);
  rim.position.set(-3, 3.7, -4.8);
  scene.add(rim);
  const lampLight = new PointLight(0xffad63, 19, 8, 2);
  lampLight.position.set(3.08, 2.37, -1.07);
  scene.add(lampLight);
  const screenSpill = new PointLight(0x8ad8b8, 4.1, 3.2, 2);
  screenSpill.position.set(0, 0.88, -0.64);
  scene.add(screenSpill);

  function setTheme(theme: Theme) {
    const light = theme === 'light';
    background.setHex(light ? 0xe1e8e5 : 0x151d23);
    fog.color.copy(background);
    floorMaterial.color.setHex(light ? 0xb6c3be : 0x343d48);
    fill.intensity = light ? 2.2 : 1.2;
    fill.groundColor.setHex(light ? 0x9aafa7 : 0x65534c);
    key.intensity = light ? 2.4 : 2.1;
    rim.intensity = light ? 0.8 : 1.35;
  lampLight.intensity = light ? 7 : 14;
    screenSpill.intensity = light ? 2.2 : 4.1;
  }
  setTheme('dark');
  return { setTheme, lamp, fog };
}
