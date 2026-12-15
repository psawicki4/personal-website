import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ElementText } from './diagram-element';
import { elementText } from './element-text';

describe('elementText', () => {
  const text = signal<ElementText | undefined>(undefined);

  const create = () => TestBed.runInInjectionContext(() => elementText(text));

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideTranslocoTesting({ pl: { process: 'Proces' }, en: { process: 'Process' } })],
    })
  );

  it('should follow the language of the page with a default text', () => {
    const shown = create();
    text.set({ key: 'process' });
    expect(shown()).toBe('Proces');

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(shown()).toBe('Process');
  });

  it('should leave a text typed by the user as it is', () => {
    const shown = create();
    text.set('process');
    expect(shown()).toBe('process');

    text.set(undefined);
    expect(shown()).toBe('');
  });
});
