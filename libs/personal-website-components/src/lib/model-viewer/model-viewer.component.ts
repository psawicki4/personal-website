import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  resource,
  ResourceStreamItem,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import type { Vector3Tuple } from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { LoadErrorComponent } from '../load-error/load-error.component';
import { SpinnerComponent } from '../spinner/spinner.component';
import { LICENSES, Model } from './model';
import { ModelScene } from './model-scene';

/** Directions on the screen: to the right and down. */
const ARROWS: Partial<Record<string, [x: number, y: number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Shows a 3D model. It brings three.js along, so use it only in `@defer` blocks. */
@Component({
  selector: 'lib-model-viewer',
  imports: [LoadErrorComponent, SpinnerComponent, TranslocoDirective],
  templateUrl: './model-viewer.component.html',
  host: { class: 'flex flex-col' },
})
export class ModelViewerComponent {
  readonly model = input.required<Model>();
  /** In radians per second. */
  readonly rotationSpeed = input(0);
  /** Plays the animation saved in the model. */
  readonly animated = input(true);
  readonly lightIntensity = input(5);
  /** Works only for models that have it. */
  readonly glow = input(true);

  // The camera belongs to the user after the start, so these are only the initial values
  readonly camera = input<Vector3Tuple>([2, 2, 4]);
  readonly target = input<Vector3Tuple>([0, 0, 0]);
  readonly zoom = input(true);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly scene = signal<ModelScene | undefined>(undefined);

  protected readonly licenses = LICENSES;
  protected readonly credits = computed(() => [this.model(), this.model().basedOn].filter((work) => !!work));
  protected readonly unsupported = signal(false);
  protected readonly gltf = resource({
    params: () => {
      const scene = this.scene();
      return scene && { scene, model: this.model() };
    },
    // With a `loader` Angular would wait for the model before it ends the start of the whole page
    stream: ({ params: { scene, model }, abortSignal }) => {
      const result = signal<ResourceStreamItem<GLTF | undefined>>({ value: undefined });
      scene.load(model, abortSignal).then(
        (value) => result.set({ value }),
        (cause: unknown) => result.set({ error: new Error(`Loading of ${model.url} failed`, { cause }) })
      );
      return result;
    },
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      try {
        const scene = new ModelScene(this.canvas().nativeElement, {
          camera: this.camera(),
          target: this.target(),
          zoom: this.zoom(),
        });
        destroyRef.onDestroy(() => void scene.dispose());
        this.scene.set(scene);
      } catch {
        this.unsupported.set(true);
      }
    });

    effect(() =>
      this.scene()?.update({
        rotationSpeed: this.rotationSpeed(),
        animated: this.animated(),
        lightIntensity: this.lightIntensity(),
        glow: this.glow(),
      })
    );

    effect(() => {
      if (this.gltf.hasValue()) {
        this.scene()?.show(this.gltf.value());
      } else {
        this.scene()?.clear();
      }
    });
  }

  protected turn(event: KeyboardEvent) {
    const direction = ARROWS[event.key];
    if (direction) {
      // The arrows would also scroll the page
      event.preventDefault();
      this.scene()?.turn(...direction);
    }
  }
}
