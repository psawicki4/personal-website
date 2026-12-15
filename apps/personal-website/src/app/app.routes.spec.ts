import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it } from 'vitest';
import sitemap from '../../public/sitemap.xml' with { loader: 'text' };
import pl from '../assets/i18n/pl.json';
import { pages, routes } from './app.routes';

describe('Routes', () => {
  it('should show the "not found" page for an unknown address', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideTranslocoTesting({ pl })] });

    const router = await RouterTestingHarness.create('/no/such-page');

    const page = router.routeNativeElement;
    expect(page?.querySelector('h1')?.textContent).toBe('Nie znaleziono strony');
    expect(page?.querySelector('a')?.getAttribute('href')).toBe('/');
  });

  it('should have a title and a description for every page', () => {
    expect(Object.keys(pl.META).sort()).toEqual(routes.map(({ title }) => title).sort());
  });

  it('should be listed in the sitemap', () => {
    const urls = Array.from(sitemap.matchAll(/<loc>(.+)<\/loc>/g), ([, url]) => url);

    expect(urls).toEqual(pages.map(({ path }) => `https://www.psawicki.dev/${path}`));
  });
});
