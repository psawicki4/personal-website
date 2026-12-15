import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MenuComponent } from './menu.component';

@Component({ template: '' })
class PageComponent {}

describe('MenuComponent', () => {
  let fixture: ComponentFixture<MenuComponent>;
  let links: HTMLAnchorElement[];

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: PageComponent }]),
        provideTranslocoTesting({ pl: { MENU: { home: 'Start', form: 'Formularz' } } }),
      ],
    });
    fixture = TestBed.createComponent(MenuComponent);
    await fixture.whenStable();
    links = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('nav a'));
  });

  it('should link to the pages', () => {
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/model-3d',
      '/diagram',
      '/form',
      '/grid',
      '/list',
    ]);
  });

  it('should mark only the open page', async () => {
    await TestBed.inject(Router).navigateByUrl('/form');
    await fixture.whenStable();

    const current = links.filter((link) => link.getAttribute('aria-current') === 'page');
    expect(current.map((link) => link.textContent)).toEqual(['Formularz']);
  });

  it('should tell the parent that a page was chosen', () => {
    const navigate = vi.fn();
    fixture.componentInstance.navigate.subscribe(navigate);

    links.find((link) => link.textContent === 'Start')?.click();

    expect(navigate).toHaveBeenCalledOnce();
  });
});
