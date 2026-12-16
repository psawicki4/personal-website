import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { firstValueFrom, Subject } from 'rxjs';
import {
  BoxGeometry,
  Camera,
  Group,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSurroundings } from './create-surroundings';
import { loadModel } from './load-model';
import { Model } from './model';
import { ModelViewerComponent } from './model-viewer.component';

/** Stands in for the graphics card, which is not available in unit tests. */
const graphics = vi.hoisted(() => ({
  supported: true,
  disposed: false,
  compiled: Promise.resolve(),
  drawFrame: null as (() => void) | null,
  /** The last frame. */
  scene: undefined as Object3D | undefined,
  camera: undefined as Camera | undefined,
  glowing: false,
  /** What is on the canvas. */
  models: [] as Object3D[],
}));
const glow = vi.hoisted(() => ({ enabled: false, drawing: false, disposed: 0 }));

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: class {
    readonly domElement: HTMLCanvasElement;

    constructor({ canvas }: { canvas: HTMLCanvasElement }) {
      if (!graphics.supported) {
        throw new Error('Error creating WebGL context.');
      }
      this.domElement = canvas;
    }

    setAnimationLoop(callback: (() => void) | null) {
      graphics.drawFrame = callback;
    }

    render(scene: Object3D, camera: Camera) {
      const models = scene.children.filter(({ type }) => type === 'Group');
      Object.assign(graphics, { scene, camera, models, glowing: glow.drawing });
    }

    clear() {
      graphics.models = [];
    }

    compileAsync() {
      return graphics.compiled;
    }

    dispose() {
      graphics.disposed = true;
    }

    setDrawingBufferSize = vi.fn();
    forceContextLoss = vi.fn();
  },
}));
vi.mock('./load-model');
vi.mock('./create-surroundings');
vi.mock('./glow', () => ({
  Glow: class {
    constructor(
      private readonly renderer: WebGLRenderer,
      private readonly scene: Scene,
      private readonly camera: Camera
    ) {}
    toggle(enabled: boolean) {
      glow.enabled = enabled;
    }
    render() {
      glow.drawing = true;
      this.renderer.render(this.scene, this.camera);
      glow.drawing = false;
    }
    dispose() {
      glow.disposed++;
    }
    resize = vi.fn();
  },
}));

const ROCK: Model = {
  url: 'rock.glb',
  scale: 1,
  title: 'Rock',
  author: 'Someone',
  source: 'https://example.com/rock',
  license: 'CC BY 4.0',
};
const PLANE: Model = { ...ROCK, url: 'plane.glb', title: 'Plane' };
const GLOW = { strength: 1, radius: 1, threshold: 1 };

function createGltf() {
  const picture = { close: vi.fn() };
  const texture = new Texture(picture);
  const material = new MeshBasicMaterial({ map: texture });
  const geometry = new BoxGeometry();
  const scene = new Group().add(new Mesh(geometry, material));

  const disposed: object[] = [];
  for (const resource of [texture, material, geometry]) {
    resource.addEventListener('dispose', () => disposed.push(resource));
  }

  return {
    gltf: { scene, animations: [] as unknown } as GLTF,
    scene,
    expectDisposed: () => {
      expect(disposed).toEqual(expect.arrayContaining([texture, material, geometry]));
      expect(picture.close).toHaveBeenCalled();
    },
  };
}

describe('ModelViewerComponent', () => {
  let fixture: ComponentFixture<ModelViewerComponent>;
  let scroll: (visible: boolean) => void;

  const element = () => fixture.nativeElement as HTMLElement;
  const caption = () => element().lastElementChild?.textContent.replace(/\s+/g, ' ').trim();
  const links = () => [...element().querySelectorAll('a')].map(({ href }) => href);
  const shownModels = () => {
    graphics.drawFrame?.();
    return graphics.models;
  };
  const reflected = () => {
    graphics.drawFrame?.();
    return (graphics.scene as Scene).environment;
  };

  /** The rest of the page doesn't wait for a model, so `whenStable` is not enough. */
  async function loaded() {
    await fixture.whenStable();
    await vi.waitFor(() => expect(element().querySelector('mat-spinner')).toBeNull());
  }

  async function show(model: Model) {
    fixture.componentRef.setInput('model', model);
    await loaded();
  }

  /** Starts to load a model, and ends when its shaders are being compiled. */
  async function startToShow(model: Model) {
    vi.mocked(loadModel).mockClear();
    fixture.componentRef.setInput('model', model);
    await vi.waitFor(() => expect(loadModel).toHaveResolved());
    await new Promise((resolve) => setTimeout(resolve));
  }

  async function tryAgain() {
    const loader = TestbedHarnessEnvironment.loader(fixture);
    await (await loader.getHarness(MatButtonHarness.with({ text: 'Ponów' }))).click();
    await loaded();
  }

  beforeEach(() => {
    Object.assign(graphics, {
      supported: true,
      disposed: false,
      compiled: Promise.resolve(),
      drawFrame: null,
      scene: undefined,
      models: [],
    });
    glow.disposed = 0;
    vi.mocked(loadModel).mockReset();
    vi.mocked(createSurroundings).mockReset();
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
          scroll = (isIntersecting) => callback([{ isIntersecting }]);
        }
        observe() {
          scroll(true);
        }
        disconnect = vi.fn();
      }
    );

    TestBed.configureTestingModule({
      providers: [
        provideTranslocoTesting({
          pl: {
            'try-again': 'Ponów',
            MODEL_VIEWER: {
              help: 'Użyj strzałek',
              error: 'Błąd',
              unsupported: 'Brak WebGL',
              'based-on': 'na podstawie',
            },
          },
        }),
      ],
    });
    fixture = TestBed.createComponent(ModelViewerComponent);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should show the model with links to its source and license', async () => {
    const rock = createGltf();
    vi.mocked(loadModel).mockResolvedValue(rock.gltf);

    await show(ROCK);

    expect(shownModels()).toEqual([rock.scene]);
    expect(caption()).toBe('Rock (Someone, CC BY 4.0)');
    expect(links()).toEqual(['https://example.com/rock', 'https://creativecommons.org/licenses/by/4.0/']);
  });

  it('should also credit the work that the model was made from', async () => {
    const stone = {
      title: 'Stone',
      author: 'Anybody',
      source: 'https://example.com/stone',
      license: 'CC BY 4.0',
    } as const;
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);

    await show({ ...ROCK, basedOn: stone });

    expect(caption()).toBe('Rock (Someone, CC BY 4.0), na podstawie Stone (Anybody, CC BY 4.0)');
    expect(links()).toContain('https://example.com/stone');
  });

  it('should not cut the sides of the model in a narrow place', async () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(100);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(400);
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    fixture.componentRef.setInput('camera', [0, 0, 4]);

    await show(ROCK);
    graphics.drawFrame?.();

    const camera = graphics.camera as PerspectiveCamera;
    camera.updateMatrixWorld();
    // The side of a model that takes half of the height
    expect(new Vector3(0.9, 0, 0).project(camera).x).toBeLessThan(1);
  });

  it('should free the memory of models that are no longer shown', async () => {
    const rock = createGltf();
    const plane = createGltf();
    vi.mocked(loadModel).mockResolvedValueOnce(rock.gltf).mockResolvedValueOnce(plane.gltf);

    await show(ROCK);
    await show(PLANE);
    expect(shownModels()).toEqual([plane.scene]);
    rock.expectDisposed();

    fixture.destroy();
    plane.expectDisposed();
    await vi.waitFor(() => expect(graphics.disposed).toBe(true));
  });

  it('should show the model when it can be drawn without blocking the page', async () => {
    const rock = createGltf();
    const compiled = new Subject<void>();
    graphics.compiled = firstValueFrom(compiled);
    vi.mocked(loadModel).mockResolvedValue(rock.gltf);

    fixture.componentRef.setInput('model', { ...ROCK, glow: GLOW });
    await vi.waitFor(() => expect(loadModel).toHaveResolved());
    graphics.drawFrame?.();
    // Even an empty scene would need the shaders of the glow
    expect(graphics.scene).toBeUndefined();
    expect(element().querySelector('mat-spinner')).not.toBeNull();

    compiled.next();
    await loaded();
    expect(shownModels()).toEqual([rock.scene]);
  });

  it('should not keep the rest of the page waiting for the model', async () => {
    vi.mocked(loadModel).mockReturnValue(firstValueFrom(new Subject<GLTF>()));
    fixture.componentRef.setInput('model', ROCK);

    await fixture.whenStable();

    expect(loadModel).toHaveBeenCalled();
    expect(element().querySelector('mat-spinner')).not.toBeNull();
  });

  it('should clear the canvas while another model loads', async () => {
    const rock = createGltf();
    vi.mocked(loadModel).mockResolvedValueOnce(rock.gltf).mockReturnValueOnce(firstValueFrom(new Subject<GLTF>()));
    await show(ROCK);
    expect(shownModels()).toEqual([rock.scene]);

    fixture.componentRef.setInput('model', PLANE);

    await vi.waitFor(() => expect(shownModels()).toEqual([]));
  });

  it('should keep the renderer until its shaders are compiled, because three.js needs it', async () => {
    const compiled = new Subject<void>();
    graphics.compiled = firstValueFrom(compiled);
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    fixture.componentRef.setInput('model', ROCK);
    await vi.waitFor(() => expect(loadModel).toHaveResolved());

    fixture.destroy();
    await new Promise((resolve) => setTimeout(resolve));
    expect(graphics.drawFrame).toBeNull();
    expect(graphics.disposed).toBe(false);

    compiled.next();
    await vi.waitFor(() => expect(graphics.disposed).toBe(true));
  });

  it('should show the model chosen last, even if another one loads later', async () => {
    const rock = createGltf();
    const plane = createGltf();
    const slowRock = new Subject<GLTF>();
    vi.mocked(loadModel).mockReturnValueOnce(firstValueFrom(slowRock)).mockResolvedValueOnce(plane.gltf);

    fixture.componentRef.setInput('model', ROCK);
    await vi.waitFor(() => expect(loadModel).toHaveBeenCalledWith(ROCK, expect.anything()));
    expect(element().querySelector('mat-spinner')).not.toBeNull();

    await show(PLANE);
    slowRock.next(rock.gltf);
    await new Promise((resolve) => setTimeout(resolve));

    expect(shownModels()).toEqual([plane.scene]);
    expect(element().querySelector('mat-spinner')).toBeNull();
    rock.expectDisposed();
  });

  it('should let three.js finish with one model before the next one takes its place', async () => {
    const compiled = new Subject<void>();
    const rock = createGltf();
    const plane = createGltf();
    vi.mocked(loadModel).mockResolvedValueOnce(rock.gltf).mockResolvedValueOnce(plane.gltf);
    graphics.compiled = firstValueFrom(compiled);
    await startToShow({ ...ROCK, glow: GLOW });

    graphics.compiled = Promise.resolve();
    await startToShow(PLANE);
    expect(glow.disposed).toBe(0);
    expect(element().querySelector('mat-spinner')).not.toBeNull();

    compiled.next();
    await loaded();
    expect(glow.disposed).toBe(1);
    expect(shownModels()).toEqual([plane.scene]);
    rock.expectDisposed();
  });

  it('should let people try again when the model fails to load', async () => {
    const rock = createGltf();
    vi.mocked(loadModel).mockRejectedValueOnce(new Error('Offline')).mockResolvedValueOnce(rock.gltf);

    await show(ROCK);
    expect(element().querySelector('[role=alert]')?.textContent).toContain('Błąd');

    await tryAgain();

    expect(element().querySelector('[role=alert]')).toBeNull();
    expect(shownModels()).toEqual([rock.scene]);
  });

  it('should let people try again also when the reflections fail', async () => {
    const surroundings = new WebGLRenderTarget();
    vi.mocked(createSurroundings).mockRejectedValueOnce(new Error('Broken')).mockResolvedValueOnce(surroundings);
    const rock = createGltf();
    vi.mocked(loadModel).mockResolvedValueOnce(rock.gltf).mockResolvedValueOnce(createGltf().gltf);

    await show({ ...ROCK, reflections: 0.5 });
    expect(element().querySelector('[role=alert]')?.textContent).toContain('Błąd');
    rock.expectDisposed();

    await tryAgain();

    expect(reflected()).toBe(surroundings.texture);
  });

  it('should free the graphics card also after its shaders turned out to be broken', async () => {
    const compiled = new Subject<void>();
    const rock = createGltf();
    vi.mocked(loadModel).mockResolvedValue(rock.gltf);
    graphics.compiled = firstValueFrom(compiled);
    await startToShow(ROCK);

    compiled.error(new Error('Broken'));
    await loaded();
    expect(element().querySelector('[role=alert]')?.textContent).toContain('Błąd');
    rock.expectDisposed();

    fixture.destroy();
    await vi.waitFor(() => expect(graphics.disposed).toBe(true));
  });

  it('should free the graphics card also when the reflections fail after the viewer is closed', async () => {
    const surroundings = new Subject<WebGLRenderTarget>();
    vi.mocked(createSurroundings).mockReturnValue(firstValueFrom(surroundings));
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    await startToShow({ ...ROCK, reflections: 0.5 });

    fixture.destroy();
    surroundings.error(new Error('Broken'));

    await vi.waitFor(() => expect(graphics.disposed).toBe(true));
  });

  it('should draw the glow only for a model that has it', async () => {
    vi.mocked(loadModel).mockImplementation(() => Promise.resolve(createGltf().gltf));

    await show({ ...PLANE, glow: GLOW });
    graphics.drawFrame?.();
    expect(graphics.glowing).toBe(true);
    expect(glow.enabled).toBe(true);

    fixture.componentRef.setInput('glow', false);
    await fixture.whenStable();
    expect(glow.enabled).toBe(false);

    await show(ROCK);
    graphics.drawFrame?.();
    expect(graphics.glowing).toBe(false);
    expect(glow.disposed).toBe(1);
  });

  it('should reflect the surroundings only in a model that asks for it', async () => {
    const surroundings = new WebGLRenderTarget();
    const dispose = vi.spyOn(surroundings, 'dispose');
    vi.mocked(createSurroundings).mockResolvedValue(surroundings);
    vi.mocked(loadModel).mockImplementation(() => Promise.resolve(createGltf().gltf));

    await show({ ...PLANE, reflections: 0.5 });
    expect(reflected()).toBe(surroundings.texture);
    expect((graphics.scene as Scene).environmentIntensity).toBe(0.5);

    await show(ROCK);
    expect(reflected()).toBeNull();

    fixture.destroy();
    await vi.waitFor(() => expect(dispose).toHaveBeenCalled());
  });

  it('should not turn on the effects of a model when another one was chosen in the meantime', async () => {
    const surroundings = new Subject<WebGLRenderTarget>();
    vi.mocked(createSurroundings).mockReturnValue(firstValueFrom(surroundings));
    vi.mocked(loadModel).mockImplementation(() => Promise.resolve(createGltf().gltf));
    fixture.componentRef.setInput('model', { ...PLANE, reflections: 0.5 });
    await vi.waitFor(() => expect(createSurroundings).toHaveBeenCalled());

    await show(ROCK);
    surroundings.next(new WebGLRenderTarget());
    await new Promise((resolve) => setTimeout(resolve));

    expect(reflected()).toBeNull();
  });

  it('should explain that the browser cannot show 3D models', async () => {
    graphics.supported = false;

    await show(ROCK);

    expect(element().querySelector('[role=alert]')?.textContent).toBe('Brak WebGL');
  });

  it('should draw only when it is on the screen', async () => {
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    await show(ROCK);
    expect(graphics.drawFrame).not.toBeNull();

    scroll(false);
    expect(graphics.drawFrame).toBeNull();

    scroll(true);
    expect(graphics.drawFrame).not.toBeNull();
  });

  it('should tell screen readers what the model is and that the arrow keys turn it', async () => {
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    await show(ROCK);

    const canvas = element().querySelector('canvas');
    const help = element().querySelector(`#${canvas?.getAttribute('aria-describedby')}`);

    // With the role "img" a screen reader would keep the arrows for itself
    expect(canvas?.getAttribute('role')).toBe('application');
    expect(canvas?.getAttribute('aria-label')).toBe(ROCK.title);
    expect(help?.textContent).toBe('Użyj strzałek');
  });

  it('should turn the model with the arrow keys', async () => {
    vi.mocked(loadModel).mockResolvedValue(createGltf().gltf);
    await show(ROCK);
    graphics.drawFrame?.();
    const before = graphics.camera?.position.clone();

    const event = new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true });
    element().querySelector('canvas')?.dispatchEvent(event);
    graphics.drawFrame?.();

    expect(graphics.camera?.position.x).toBeLessThan(before?.x ?? 0);
    expect(event.defaultPrevented).toBe(true);
  });
});
