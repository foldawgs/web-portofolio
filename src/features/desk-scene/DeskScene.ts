import {
  ACESFilmicToneMapping, Mesh, PCFShadowMap, PerspectiveCamera, Raycaster, Scene,
  Vector2, Vector3, WebGLRenderer, type Material, Texture,
} from 'three';
import { constrainOrbit, easeCamera, isDrag, wrapAngle } from './interaction';
import { displayHeight, displayWidth } from './laptop';
import { loadLaptop } from './loadLaptop';
import { createScreen } from './screen';
import { dressSet } from './set';
import { makeAtmosphere } from './atmosphere';
import type { Theme } from '../portfolio/theme';

type SceneEvents = { open: () => void; settled: (focused: boolean) => void; failed: () => void };
type Pose = { position: Vector3; target: Vector3 };
type Pointer = { id: number; x: number; y: number; azimuth: number; elevation: number; dragging: boolean };

function blendPose(from: Pose, to: Pose, amount: number, position: Vector3, target: Vector3) {
  const start = from.position.clone().sub(from.target);
  const end = to.position.clone().sub(to.target);
  const startAngle = Math.atan2(start.x, start.z);
  const arc = wrapAngle(Math.atan2(end.x, end.z) - startAngle);
  const angle = startAngle + arc * amount;
  const radius = Math.hypot(start.x, start.z) * (1 - amount) + Math.hypot(end.x, end.z) * amount;
  target.lerpVectors(from.target, to.target, amount);
  position.set(Math.sin(angle) * radius, start.y * (1 - amount) + end.y * amount, Math.cos(angle) * radius);
  position.add(target);
}

export class DeskScene {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(38, 1, 0.05, 80);
  private resizeObserver: ResizeObserver;
  private motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private raycaster = new Raycaster();
  private target = new Vector3();
  private orbit = constrainOrbit(0, 0);
  private pointer?: Pointer;
  private frame = 0;
  private disposed = false;
  private focused = false;
  private active = true;
  private theme: Theme = 'dark';
  private world: ReturnType<typeof dressSet>;
  private atmosphere: ReturnType<typeof makeAtmosphere>;
  private look = new Vector2();
  private pointerLook = new Vector2();
  private reveal = 0;
  private lastDraw = 0;
  private lastPaint = 0;
  private needsAlignment = true;
  private startTime = performance.now();
  private transition?: { start: number; from: Pose; fromReveal: number };

  static async create(host: HTMLElement, events: SceneEvents) {
    const screen = createScreen();
    try {
      const laptop = await loadLaptop(screen.texture);
      return new DeskScene(host, events, screen, laptop);
    } catch (error) {
      screen.texture.dispose();
      throw error;
    }
  }

  private constructor(
    private host: HTMLElement,
    private events: SceneEvents,
    private screen: ReturnType<typeof createScreen>,
    private laptop: Awaited<ReturnType<typeof loadLaptop>>,
  ) {
    this.renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.world = dressSet(this.scene);
    this.atmosphere = makeAtmosphere(this.scene);
    this.atmosphere.setTheme(this.theme);
    this.scene.add(this.laptop.root);
    this.scene.updateMatrixWorld(true);
    const canvas = this.renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.resetLook);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointercancel', this.clearPointer);
    canvas.addEventListener('lostpointercapture', this.clearPointer);
    canvas.addEventListener('webglcontextlost', this.onContextLost);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(host);
    this.motion.addEventListener('change', this.onMotionChange);
    this.resize();
  }

  setActive(active: boolean) {
    this.active = active;
    if (active) this.draw();
    else cancelAnimationFrame(this.frame);
  }

  setTheme(theme: Theme) {
    if (theme === this.theme) return;
    this.theme = theme;
    this.world.setTheme(theme);
    this.atmosphere.setTheme(theme);
    this.lastPaint = 0;
    this.draw();
  }

  setFocused(focused: boolean) {
    if (this.disposed || this.focused === focused) return;
    this.focused = focused;
    this.needsAlignment = focused;
    this.pointer = undefined;
    this.transition = this.motion.matches ? undefined : {
      start: performance.now() + (!focused && this.reveal === 1 ? 165 : 0),
      from: { position: this.camera.position.clone(), target: this.target.clone() },
      fromReveal: this.reveal,
    };
    this.lastPaint = 0;
    this.draw();
    if (!this.transition && this.motion.matches) this.events.settled(focused);
  }

  private getPose(): Pose {
    if (this.focused) {
      const display = this.laptop.display;
      const target = display.getWorldPosition(new Vector3());
      const normal = new Vector3(0, 0, 1).transformDirection(display.matrixWorld);
      const tangent = Math.tan(this.camera.fov * Math.PI / 360);
      const distance = Math.max(
        displayHeight / (2 * tangent * 0.86),
        displayWidth / (2 * tangent * this.camera.aspect * 0.92),
      );
      return { position: target.clone().addScaledVector(normal, distance), target };
    }
    const portrait = this.camera.aspect < 0.95;
    const target = new Vector3(portrait ? -0.12 : 0.24, 1.02, 0.08);
    const azimuth = -0.36 + this.orbit.azimuth;
    const elevation = 0.33 + this.orbit.elevation;
    const radius = portrait ? Math.max(8.9, 8.2 / this.camera.aspect) : 8.75;
    const horizontal = radius * Math.cos(elevation);
    const position = target.clone().add(new Vector3(
      Math.sin(azimuth) * horizontal, radius * Math.sin(elevation), Math.cos(azimuth) * horizontal,
    ));
    const right = new Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
    const bias = 0.285 + 0.045 * Math.cos(this.orbit.azimuth) - 0.08 * Math.max(0, Math.sin(this.orbit.azimuth));
    const shift = portrait ? 0 : -radius * Math.tan(this.camera.fov * Math.PI / 360) * this.camera.aspect * bias;
    target.addScaledVector(right, shift);
    position.addScaledVector(right, shift);
    if (portrait) {
      target.y -= radius * 0.11;
      position.y -= radius * 0.11;
    }
    return { position, target };
  }

  private resize = () => {
    const { clientWidth, clientHeight } = this.host;
    if (!clientWidth || !clientHeight) return;
    this.camera.aspect = clientWidth / clientHeight;
    this.needsAlignment = this.focused;
    this.world.fog.near = this.camera.aspect < 0.95 ? 15 : 9;
    this.world.fog.far = this.camera.aspect < 0.95 ? 42 : 27;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.renderer.shadowMap.needsUpdate = true;
    this.draw();
  };

  private onMotionChange = () => this.draw();

  private positionInterface() {
    const display = this.laptop.display;
    const corner = (x: number, y: number) =>
      new Vector3(x * displayWidth / 2, y * displayHeight / 2, 0)
        .applyMatrix4(display.matrixWorld).project(this.camera);
    const topLeft = corner(-1, 1);
    const bottomRight = corner(1, -1);
    const style = this.host.parentElement?.style;
    style?.setProperty('--screen-left', `${(topLeft.x + 1) * 50}%`);
    style?.setProperty('--screen-top', `${(1 - topLeft.y) * 50}%`);
    style?.setProperty('--screen-width', `${(bottomRight.x - topLeft.x) * 50}%`);
    style?.setProperty('--screen-height', `${(topLeft.y - bottomRight.y) * 50}%`);
  }

  private draw = () => {
    cancelAnimationFrame(this.frame);
    if (this.disposed || !this.active) return;
    this.render(performance.now());
  };

  private tick = (now: number) => {
    if (this.disposed || !this.active) return;
    if (this.transition || now - this.lastDraw >= 31) this.render(now);
    else this.frame = requestAnimationFrame(this.tick);
  };

  private render(now: number) {
    this.lastDraw = now;
    const pose = this.getPose();
    const transition = this.transition;
    const still = this.motion.matches;
    const duration = this.focused ? 1050 : 900;
    const progress = transition && !still ? (now - transition.start) / duration : 1;
    this.camera.position.copy(pose.position);
    this.target.copy(pose.target);
    if (transition) {
      const amount = easeCamera(progress);
      blendPose(transition.from, pose, amount, this.camera.position, this.target);
    }
    const time = (now - this.startTime) / 1000;
    const reveal = transition && !still
      ? transition.fromReveal + ((this.focused ? 1 : 0) - transition.fromReveal) *
        easeCamera(this.focused ? (progress - 0.29) / 0.71 : (progress - 0.1) / 0.7)
      : Number(this.focused);
    if (this.reveal !== reveal || !this.lastPaint || (reveal < 1 && !still && now - this.lastPaint >= 49)) {
      this.reveal = reveal;
      this.lastPaint = now;
      this.look.lerp(this.pointerLook, 0.22);
      this.screen.paint(time, this.look, reveal, this.theme, still);
    }
    this.world.lamp.visible = this.camera.aspect >= 1.4 && reveal < 0.88;
    if (!still) this.atmosphere.update(time);
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
    if (progress >= 1) {
      this.transition = undefined;
      if (this.focused && (transition || this.needsAlignment)) this.positionInterface();
      this.needsAlignment = false;
      if (transition) this.events.settled(this.focused);
    }
    if (!still || this.transition) this.frame = requestAnimationFrame(this.tick);
  }

  private hitsLaptop(event: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const point = new Vector2((event.clientX - rect.left) / rect.width * 2 - 1,
      -(event.clientY - rect.top) / rect.height * 2 + 1);
    this.raycaster.setFromCamera(point, this.camera);
    const hit = this.raycaster.intersectObject(this.laptop.root, true)[0]?.object;
    return hit === this.laptop.display || hit === this.laptop.power || hit?.name === 'PowerLight';
  }

  private onPointerDown = (event: PointerEvent) => {
    if (this.focused || this.transition || event.button !== 0 || this.pointer) return;
    this.pointer = {
      id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false, ...this.orbit,
    };
    this.renderer.domElement.setPointerCapture(event.pointerId);
  };

  private onPointerMove = (event: PointerEvent) => {
    if (this.focused || this.transition) return;
    const bounds = this.renderer.domElement.getBoundingClientRect();
    this.pointerLook.set((event.clientX - bounds.left) / bounds.width * 2 - 1,
      (event.clientY - bounds.top) / bounds.height * 2 - 1);
    const pointer = this.pointer;
    const canvas = this.renderer.domElement;
    if (!pointer) {
      canvas.style.cursor = this.hitsLaptop(event) ? 'pointer' : 'grab';
      return;
    }
    if (pointer.id !== event.pointerId) return;
    pointer.dragging ||= isDrag(pointer.x, pointer.y, event.clientX, event.clientY);
    if (!pointer.dragging) return;
    canvas.style.cursor = 'grabbing';
    this.orbit = constrainOrbit(pointer.azimuth - (event.clientX - pointer.x) * 0.008,
      pointer.elevation + (event.clientY - pointer.y) * 0.003);
    this.draw();
  };

  private resetLook = () => this.pointerLook.set(0, 0);

  private onPointerUp = (event: PointerEvent) => {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId) return;
    this.clearPointer(event);
    if (!pointer.dragging && !isDrag(pointer.x, pointer.y, event.clientX, event.clientY) &&
        this.hitsLaptop(event)) this.events.open();
  };

  private clearPointer = (event: PointerEvent) => {
    if (this.pointer?.id !== event.pointerId) return;
    this.pointer = undefined;
    this.renderer.domElement.style.cursor = 'grab';
  };

  private onContextLost = () => {
    this.events.failed();
    this.dispose();
  };

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizeObserver.disconnect();
    this.motion.removeEventListener('change', this.onMotionChange);
    this.atmosphere.dispose();
    const geometries = new Set<Mesh['geometry']>();
    const materials = new Set<Material>();
    const textures = new Set<Texture>();
    this.scene.traverse((object) => {
      if (!(object instanceof Mesh)) return;
      geometries.add(object.geometry);
      for (const material of [object.material].flat() as Material[]) {
        materials.add(material);
        if ('map' in material && material.map instanceof Texture) textures.add(material.map);
      }
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
