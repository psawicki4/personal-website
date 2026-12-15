import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, TitleStrategy } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PageMetadata } from './page-metadata';

@Component({ template: '' })
class PageComponent {}

const metaContent = (selector: string) => document.head.querySelector(`meta[${selector}]`)?.getAttribute('content');

describe('PageMetadata', () => {
  const canonical = document.createElement('link');
  let router: RouterTestingHarness;

  beforeEach(async () => {
    canonical.rel = 'canonical';
    document.head.append(canonical);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', title: 'home', component: PageComponent },
          { path: 'form', title: 'form', component: PageComponent },
        ]),
        { provide: TitleStrategy, useExisting: PageMetadata },
        provideTranslocoTesting({
          pl: {
            META: {
              home: { title: 'Portfolio', description: 'Opis portfolio' },
              form: { title: 'Formularz', description: 'Opis formularza' },
            },
          },
          en: { META: { form: { title: 'Form', description: 'About the form' } } },
        }),
      ],
    });
    router = await RouterTestingHarness.create('/');
  });

  afterEach(() => canonical.remove());

  it('should describe every opened page', async () => {
    expect(document.title).toBe('Portfolio');
    expect(canonical.href).toBe('https://www.psawicki.dev/');

    await router.navigateByUrl('/form');

    expect(document.title).toBe('Formularz');
    expect(metaContent('name="description"')).toBe('Opis formularza');
    expect(metaContent('property="og:title"')).toBe('Formularz');
    expect(metaContent('property="og:description"')).toBe('Opis formularza');
    expect(metaContent('property="og:url"')).toBe('https://www.psawicki.dev/form');
    expect(canonical.href).toBe('https://www.psawicki.dev/form');
  });

  it('should follow the language', async () => {
    await router.navigateByUrl('/form');

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(document.title).toBe('Form');
    expect(metaContent('name="description"')).toBe('About the form');
  });

  it('should treat addresses with parameters as the same page', async () => {
    await router.navigateByUrl('/form?utm_source=linkedin#top');

    expect(canonical.href).toBe('https://www.psawicki.dev/form');
  });
});
