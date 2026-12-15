import { afterNextRender, DestroyRef, inject, Service, signal } from '@angular/core';

@Service()
export class PortraitService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly _portrait = signal(false);

  readonly portrait = this._portrait.asReadonly();

  constructor() {
    afterNextRender(() => {
      const query = matchMedia('(orientation: portrait)');
      const update = () => this._portrait.set(query.matches);

      update();
      query.addEventListener('change', update);
      this.destroyRef.onDestroy(() => query.removeEventListener('change', update));
    });
  }
}
