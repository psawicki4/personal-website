import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, TitleStrategy } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { LANG_CODES } from 'utils';
import { routes } from './app.routes';
import { PageMetadata } from './page-metadata';
import { TranslationLoader } from './translation-loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    { provide: TitleStrategy, useExisting: PageMetadata },
    provideBrowserGlobalErrorListeners(),
    provideTransloco({
      config: {
        availableLangs: [...LANG_CODES],
        defaultLang: 'pl',
        fallbackLang: 'pl',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
      },
      loader: TranslationLoader,
    }),
    provideClientHydration(),
  ],
};
