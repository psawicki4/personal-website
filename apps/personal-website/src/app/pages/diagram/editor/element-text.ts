import { computed, inject, Signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { LangService } from 'utils';
import { ElementText } from './diagram-element';

/** Translates a default text of a diagram element, and leaves a text typed by the user as it is. */
export function elementText(text: () => ElementText | undefined): Signal<string> {
  const transloco = inject(TranslocoService);
  const { lang } = inject(LangService);

  return computed(() => {
    const value = text() ?? '';
    return typeof value === 'string' ? value : transloco.translate(value.key, {}, lang());
  });
}
