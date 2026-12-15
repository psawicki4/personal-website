import { Service } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import pl from '../assets/i18n/pl.json';

/**
 * Polish is part of the main bundle: every page comes from the server in Polish and hydration needs
 * the same texts at once. Other languages are separate files, loaded when somebody needs them.
 */
@Service()
export class TranslationLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> | Promise<Translation> {
    return lang === 'en' ? import('../assets/i18n/en.json').then((file) => file.default) : of(pl);
  }
}
