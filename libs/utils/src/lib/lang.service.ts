import { computed, DOCUMENT, effect, inject, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@jsverse/transloco';
import { catchError, EMPTY, map, Subject, switchMap } from 'rxjs';
import { storage } from './storage';

export const LANG_CODES = ['pl', 'en'] as const;

export type LangCode = (typeof LANG_CODES)[number];

const STORAGE_KEY = 'langCode';

const findLang = (value: string | null | undefined) => LANG_CODES.find((code) => code === value);

@Service()
export class LangService {
  private readonly document = inject(DOCUMENT);
  private readonly transloco = inject(TranslocoService);
  private readonly requested = new Subject<LangCode>();

  /** The language of the texts on the screen, it changes only after they are loaded. */
  readonly lang = computed(() => findLang(this.transloco.activeLang()) ?? 'pl');

  constructor() {
    this.requested
      .pipe(
        // The last choice wins, also when an earlier language needs more time to load
        switchMap((lang) =>
          this.transloco.load(lang).pipe(
            map(() => lang),
            catchError(() => EMPTY)
          )
        ),
        takeUntilDestroyed()
      )
      .subscribe((lang) => this.transloco.setActiveLang(lang));

    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  /** Switches from Polish, the language of the server-rendered page, to the one the visitor prefers. */
  initLanguage() {
    this.requested.next(findLang(storage.get(STORAGE_KEY)) ?? this.browserLanguage());
  }

  setLanguage(lang: LangCode) {
    storage.set(STORAGE_KEY, lang);
    this.requested.next(lang);
  }

  private browserLanguage(): LangCode {
    const supported = navigator.languages.map((language) => findLang(language.slice(0, 2)));
    return supported.find((lang) => lang !== undefined) ?? 'en';
  }
}
