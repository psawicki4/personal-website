import { TestBed } from '@angular/core/testing';
import { Translation } from '@jsverse/transloco';
import { firstValueFrom, from } from 'rxjs';
import { describe, expect, it } from 'vitest';
import en from '../assets/i18n/en.json';
import pl from '../assets/i18n/pl.json';
import { TranslationLoader } from './translation-loader';

const keysOf = (translation: object, prefix = ''): string[] =>
  Object.entries(translation).flatMap(([key, value]: [string, unknown]) =>
    typeof value === 'object' && value ? keysOf(value, `${prefix}${key}.`) : `${prefix}${key}`
  );

describe('TranslationLoader', () => {
  it('should return Polish at once, so that hydration renders the same page as the server', () => {
    let translation: Translation | undefined;
    from(TestBed.inject(TranslationLoader).getTranslation('pl')).subscribe((value) => (translation = value));

    expect(translation).toEqual(pl);
  });

  it('should load English on demand', async () => {
    const translation = await firstValueFrom(from(TestBed.inject(TranslationLoader).getTranslation('en')));

    expect(translation).toEqual(en);
  });

  it('should have the same texts in every language', () => {
    expect(keysOf(en).sort()).toEqual(keysOf(pl).sort());
  });
});
