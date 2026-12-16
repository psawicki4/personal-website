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
import { createSurroundings } from './create-surroundings';
import { disposeModel } from './dispose-model';
import { Glow } from './glow';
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
  private surroundings: WebGLRenderTarget | undefined;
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

  /**
   * Turns on the effects of a model and compiles its shaders in the background. On first use it would block
   * the whole page.
   */
  async prepare({ scene }: GLTF, { glow, reflections }: Model) {
    if (reflections) {
      this.surroundings ??= createSurroundings(this.renderer);
      this.scene.environment = this.surroundings.texture;
      this.scene.environmentIntensity = reflections;
    } else {
      this.scene.environment = null;
    }

    this.glow?.dispose();
    this.glow = glow && new Glow(this.renderer, this.scene, this.camera, glow);
    this.glow?.toggle(this.glowing);
    this.resize();

    const compile = () => this.renderer.compileAsync(scene, this.camera, this.scene);
    const compiled = this.glow ? this.glow.compile(compile) : compile();
    this.compiling = Promise.all([this.compiling, compiled]);
    await compiled;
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
    }
  }

  async dispose() {
    this.sizeObserver.disconnect();
    this.visibilityObserver.disconnect();
    this.renderer.setAnimationLoop(null);
    this.controls.dispose();
    this.clear();
    // Three.js can't stop compiling, and without the renderer it would end with an error
    await this.compiling;
    this.glow?.dispose();
    this.surroundings?.dispose();
    this.renderer.dispose();
    // Browsers limit the number of contexts, and an unused one waits for the garbage collector
    this.renderer.forceContextLoss();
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
    this.camera.updateProjectionMatrix();
    // Screens have up to 4 times more pixels, but above 2 nobody can see the difference
    const pixelRatio = Math.min(devicePixelRatio, 2);
    this.renderer.setDrawingBufferSize(width, height, pixelRatio);
    this.glow?.resize(width, height, pixelRatio);
    // A new size clears the canvas
    this.render();
  }

  private render() {
    if (this.glow) {
      this.glow.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
