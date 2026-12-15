import { EnvironmentProviders, importProvidersFrom } from '@angular/core';
import { Translation, TranslocoTestingModule } from '@jsverse/transloco';

/** The real Transloco with translations given by the test, loaded before the first render. */
export function provideTranslocoTesting(langs: { pl?: Translation; en?: Translation } = {}): EnvironmentProviders {
  return importProvidersFrom(
    TranslocoTestingModule.forRoot({
      langs: { pl: {}, en: {}, ...langs },
      translocoConfig: { availableLangs: ['pl', 'en'], defaultLang: 'pl', reRenderOnLangChange: true },
      preloadLangs: true,
    })
  );
}
