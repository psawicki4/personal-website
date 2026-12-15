import { TestBed } from '@angular/core/testing';
import { provideTransloco, TRANSLOCO_LOADER, Translation, TranslocoService } from '@jsverse/transloco';
import { defer, Observable, of, Subject, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LANG_CODES, LangService } from './lang.service';

describe('LangService', () => {
  let english: Observable<Translation>;

  const createService = () => {
    const service = TestBed.inject(LangService);
    // The first render loads Polish
    TestBed.inject(TranslocoService).load('pl').subscribe();
    return service;
  };

  beforeEach(() => {
    english = of({ hello: 'Hello' });
    TestBed.configureTestingModule({
      providers: [
        provideTransloco({
          config: { availableLangs: [...LANG_CODES], defaultLang: 'pl', fallbackLang: 'pl', failedRetries: 0 },
        }),
        {
          provide: TRANSLOCO_LOADER,
          useValue: {
            getTranslation: (lang: string) => (lang === 'en' ? defer(() => english) : of({ hello: 'Cześć' })),
          },
        },
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  describe('at the start', () => {
    const initWith = (languages: string[]) => {
      vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages);
      const service = createService();
      service.initLanguage();
      return service.lang();
    };

    it('should prefer the language chosen during an earlier visit', () => {
      localStorage.setItem('langCode', 'en');
      expect(initWith(['pl-PL'])).toBe('en');
    });

    it('should take the first supported language of the browser', () => {
      expect(initWith(['de-DE', 'pl', 'en-US'])).toBe('pl');
    });

    it('should use English when the browser has no supported language', () => {
      expect(initWith(['de-DE', 'fr'])).toBe('en');
    });

    it('should ignore an unknown saved value', () => {
      localStorage.setItem('langCode', 'xx');
      expect(initWith(['pl-PL'])).toBe('pl');
    });
  });

  it('should remember the choice and describe the page with the right language', () => {
    const service = createService();

    service.setLanguage('en');
    TestBed.tick();

    expect(service.lang()).toBe('en');
    expect(localStorage.getItem('langCode')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('should let the last choice win when an earlier language loads later', () => {
    const slowEnglish = new Subject<Translation>();
    english = slowEnglish;
    const service = createService();

    service.setLanguage('en');
    service.setLanguage('pl');
    slowEnglish.next({ hello: 'Hello' });
    slowEnglish.complete();

    expect(service.lang()).toBe('pl');
  });

  it('should keep the language when the new one does not load, and allow another try', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    english = throwError(() => new Error('offline'));
    const service = createService();

    service.setLanguage('en');
    expect(service.lang()).toBe('pl');

    english = of({ hello: 'Hello' });
    service.setLanguage('en');
    expect(service.lang()).toBe('en');
  });

  it('should work when the browser blocks the storage', () => {
    const blocked = () => {
      throw new DOMException('The operation is insecure', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pl']);
    const service = createService();

    service.initLanguage();
    expect(service.lang()).toBe('pl');

    service.setLanguage('en');
    expect(service.lang()).toBe('en');
  });
});
