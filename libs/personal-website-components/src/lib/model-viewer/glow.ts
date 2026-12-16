import { Camera, HalfFloatType, Scene, Vector2, WebGLRenderer, WebGLRenderTarget } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GlowOptions } from './model';

/** Draws a scene with light spreading around its brightest parts. The background stays transparent. */
export class Glow {
  private readonly composer: EffectComposer;
  private readonly bloom: UnrealBloomPass;
  private readonly output = new OutputPass();

  constructor(
    private readonly renderer: WebGLRenderer,
    scene: Scene,
    camera: Camera,
    { strength, radius, threshold }: GlowOptions
  ) {
    // Ordinary textures can't hold colors brighter than white, and `antialias` works only on the canvas
    this.composer = new EffectComposer(renderer, new WebGLRenderTarget(1, 1, { type: HalfFloatType, samples: 4 }));
    this.bloom = new UnrealBloomPass(new Vector2(1, 1), strength, radius, threshold);
    this.composer.addPass(new RenderPass(scene, camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(this.output);
  }

  /** Without the glow the scene is still drawn here, because the canvas needs different shaders. */
  toggle(enabled: boolean) {
    this.bloom.enabled = enabled;
  }

  resize(width: number, height: number, pixelRatio: number) {
    this.composer.setSize(Math.floor(width * pixelRatio), Math.floor(height * pixelRatio));
    // The glow is blurred anyway, and this way it is equally wide on every screen
    this.bloom.setSize(width, height);
  }

  /** Three.js chooses shaders by the place where it draws. */
  compile<T>(compile: () => T): T {
    this.renderer.setRenderTarget(this.composer.readBuffer);
    const result = compile();
    this.renderer.setRenderTarget(null);
    return result;
  }

  render() {
    this.composer.render();
  }

  dispose() {
    this.bloom.dispose();
    this.output.dispose();
    this.composer.dispose();
  }
}
