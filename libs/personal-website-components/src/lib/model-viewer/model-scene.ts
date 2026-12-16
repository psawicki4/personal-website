import {
  AmbientLight,
  AnimationMixer,
  DirectionalLight,
  Object3D,
  PerspectiveCamera,
  Scene,
  Timer,
  Vector3Tuple,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { compileShaders } from './compile-shaders';
import { createSurroundings } from './create-surroundings';
import { disposeModel } from './dispose-model';
import { Glow } from './glow';
import { loadModel } from './load-model';
import { Model } from './model';

interface SceneOptions {
  camera: Vector3Tuple;
  /** The point the camera looks at. */
  target: Vector3Tuple;
  zoom: boolean;
}

interface SceneSettings {
  /** In radians per second. */
  rotationSpeed: number;
  /** Plays the animation saved in the model. */
  animated: boolean;
  lightIntensity: number;
  /** Works only for models that have it. */
  glow: boolean;
}

const KEYBOARD_STEP = Math.PI / 16;

/** Draws a model on a canvas and lets people look at it from every side. It knows nothing about Angular. */
export class ModelScene {
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera();
  private readonly light = new DirectionalLight();
  private readonly timer = new Timer();
  private readonly sizeObserver = new ResizeObserver(() => this.resize());
  private readonly visibilityObserver = new IntersectionObserver((entries) => {
    // Drawing costs power, so it stops when the canvas is outside the screen
    const visible = entries.at(-1)?.isIntersecting;
    this.renderer.setAnimationLoop(visible ? () => this.animate() : null);
  });

  private rotationSpeed = 0;
  private animated = true;
  private glowing = true;
  private model: Object3D | undefined;
  private mixer: AnimationMixer | undefined;
  private glow: Glow | undefined;
  private surroundings: Promise<WebGLRenderTarget> | undefined;
  /** Three.js can't stop compiling, so whatever it compiles has to stay until this ends. */
  private compiling: Promise<unknown> | undefined;

  /** Throws an error when the browser doesn't support WebGL. */
  constructor(canvas: HTMLCanvasElement, { camera, target, zoom }: SceneOptions) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });

    this.camera.position.set(...camera);
    this.light.position.set(5, 5, 5);
    this.scene.add(new AmbientLight(0xffffff, 0.8), this.light);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(...target);
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.enableZoom = zoom;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 10;
    // Swiping up and down scrolls the page, even when it starts on the model
    canvas.style.touchAction = 'pan-y';

    this.sizeObserver.observe(canvas);
    this.visibilityObserver.observe(canvas);
  }

  update({ rotationSpeed, animated, lightIntensity, glow }: SceneSettings) {
    this.rotationSpeed = rotationSpeed;
    this.animated = animated;
    this.light.intensity = lightIntensity;
    this.glowing = glow;
    this.glow?.toggle(glow);
  }

  /** Turns the model in a direction on the screen, as if it was dragged there. */
  turn(x: number, y: number) {
    this.controls.rotateLeft(x * KEYBOARD_STEP);
    this.controls.rotateUp(y * KEYBOARD_STEP);
  }

  /** Loads a model and turns on its effects. Nothing is visible until `show`. */
  async load(model: Model, signal: AbortSignal): Promise<GLTF> {
    const { glow, reflections } = model;
    const loading = loadModel(model, signal);
    try {
      const [gltf, surroundings] = await Promise.all([loading, reflections ? this.getSurroundings() : undefined]);
      await this.compiling;
      // Meanwhile another model could be chosen
      signal.throwIfAborted();

      this.scene.environment = surroundings?.texture ?? null;
      this.scene.environmentIntensity = reflections ?? 1;
      this.glow?.dispose();
      this.glow = glow && new Glow(this.renderer, this.scene, this.camera, glow);
      this.resize();
      await this.compile(gltf.scene);
      signal.throwIfAborted();
      return gltf;
    } catch (error) {
      // Nobody will see this model, even if it loads later
      loading.then(
        ({ scene }) => disposeModel(scene),
        () => undefined
      );
      throw error;
    }
  }

  /** Replaces the model. */
  show({ scene, animations: [animation] }: GLTF) {
    this.clear();
    this.model = scene;
    this.scene.add(scene);

    if (animation) {
      this.mixer = new AnimationMixer(scene);
      this.mixer.clipAction(animation).play();
    }
  }

  clear() {
    if (this.model) {
      this.scene.remove(this.model);
      disposeModel(this.model);
      this.model = undefined;
      this.mixer = undefined;
      this.renderer.clear();
    }
  }

  async dispose() {
    this.sizeObserver.disconnect();
    this.visibilityObserver.disconnect();
    this.renderer.setAnimationLoop(null);
    this.controls.dispose();
    this.clear();
    await this.compiling;
    const surroundings = await this.surroundings?.catch(() => undefined);
    this.glow?.dispose();
    surroundings?.dispose();
    this.renderer.dispose();
    // Browsers limit the number of contexts, and an unused one waits for the garbage collector
    this.renderer.forceContextLoss();
  }

  /** All models share them. */
  private async getSurroundings() {
    this.surroundings ??= createSurroundings(this.renderer);
    try {
      return await this.surroundings;
    } catch (error) {
      // The next attempt needs new ones
      this.surroundings = undefined;
      throw error;
    }
  }

  private compile(model: Object3D) {
    // The model is in the scene only for a moment, to be compiled
    this.scene.add(model);
    const compiled = compileShaders(this.renderer, () => this.draw());
    this.scene.remove(model);
    this.glow?.toggle(this.glowing);
    this.compiling = compiled.catch(() => undefined);
    return compiled;
  }

  private animate() {
    // After a break the model moves on from where it stopped
    const seconds = Math.min(this.timer.update().getDelta(), 0.1);
    if (this.animated) {
      this.mixer?.update(seconds);
    }
    this.model?.rotateY(this.rotationSpeed * seconds);
    this.controls.update();
    this.render();
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.renderer.domElement;
    this.camera.aspect = width / height;
    // A model takes up to half of the height, so in a canvas narrower than that it has to be smaller
    this.camera.zoom = Math.min(this.camera.aspect * 2, 1);
    this.camera.updateProjectionMatrix();
    // Screens have up to 4 times more pixels, but above 2 nobody can see the difference
    const pixelRatio = Math.min(devicePixelRatio, 2);
    this.renderer.setDrawingBufferSize(width, height, pixelRatio);
    this.glow?.resize(width, height, pixelRatio);
    // A new size clears the canvas
    this.render();
  }

  private render() {
    // Without a model there is nothing to draw, and the effects of the next one may not be ready yet
    if (this.model) {
      this.draw();
    }
  }

  private draw() {
    if (this.glow) {
      this.glow.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
