import { Mesh, MeshBasicMaterial, type Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import laptopUrl from '../../assets/laptop.glb?url';

export async function loadLaptop(texture: Texture) {
  const { scene: root } = await new GLTFLoader().loadAsync(laptopUrl);
  const display = root.getObjectByName('DisplaySurface');
  const power = root.getObjectByName('PowerButton');
  if (!(display instanceof Mesh) || !(power instanceof Mesh)) {
    throw new Error('The laptop model is missing its interactive parts.');
  }
  root.traverse((object) => {
    if (!(object instanceof Mesh) || object === display) return;
    object.castShadow = true;
    object.receiveShadow = true;
  });
  display.material.dispose();
  display.material = new MeshBasicMaterial({ map: texture, toneMapped: false, fog: false });
  return { root, display, power };
}
