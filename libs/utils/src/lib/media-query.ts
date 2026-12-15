import { afterNextRender, DestroyRef, inject, Signal, signal } from '@angular/core';

/**
 * Tells whether a media query matches. The server cannot know the answer, so it is `false` until
 * the first render is over. Otherwise hydration would find a page that the server didn't send.
 */
export function mediaQuery(query: string): Signal<boolean> {
  const destroyRef = inject(DestroyRef);
  const matches = signal(false);

  afterNextRender(() => {
    const list = matchMedia(query);
    const update = () => matches.set(list.matches);

    update();
    list.addEventListener('change', update);
    destroyRef.onDestroy(() => list.removeEventListener('change', update));
  });

  return matches.asReadonly();
}
