import { inject, Service, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export const LANG_CODES = ['pl', 'en'] as const;

export type LangCode = (typeof LANG_CODES)[number];

@Service()
export class LangService {
  private readonly transloco = inject(TranslocoService);
  private readonly _lang = signal<LangCode>('pl');

  readonly lang = this._lang.asReadonly();

  initLanguage() {
    const preferred = localStorage.getItem('langCode') ?? navigator.language.slice(0, 2);
    const lang = LANG_CODES.find((code) => code === preferred);
    if (lang) {
      this.transloco.load(lang).subscribe(() => {
        this.transloco.setActiveLang(lang);
        this._lang.set(lang);
      });
    }
  }

  setLanguage(lang: LangCode) {
    this.transloco.setActiveLang(lang);
    localStorage.setItem('langCode', lang);
    this._lang.set(lang);
  }
}
