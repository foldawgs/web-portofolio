import { mkdir, writeFile } from 'node:fs/promises';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { makeLaptop } from '../src/features/desk-scene/laptop.ts';

// The exporter uses the browser FileReader API to package its binary buffers.
globalThis.FileReader ??= class {
  result = null;
  onloadend = null;

  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
};

const folder = new URL('../src/assets/', import.meta.url);
await mkdir(folder, { recursive: true });
const model = await new GLTFExporter().parseAsync(makeLaptop().root, { binary: true });
await writeFile(new URL('laptop.glb', folder), Buffer.from(model));
