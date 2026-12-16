import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { MenuDrawerComponent } from './menu-drawer.component';

@Component({
  imports: [MenuDrawerComponent],
  template: `<button type="button" (click)="drawer.open()">Otwórz</button><lib-menu-drawer #drawer />`,
})
class PageComponent {}

describe('MenuDrawerComponent', () => {
  let drawer: HTMLDialogElement | null;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTranslocoTesting({ pl: { 'close-menu': 'Zamknij menu', MENU: { home: 'Start', label: 'Menu' } } }),
      ],
    });
    const fixture = TestBed.createComponent(PageComponent);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    drawer = page.querySelector('dialog');
    page.querySelector('button')?.click();
  });

  it('should show the menu when somebody asks for it', () => {
    expect(drawer?.open).toBe(true);
    expect(drawer?.ariaLabel).toBe('Menu');
  });

  it('should make room for the chosen page', () => {
    drawer?.querySelector('a')?.click();

    expect(drawer?.open).toBe(false);
  });

  it('should close also when nobody chooses a page', () => {
    drawer?.querySelector<HTMLElement>('button[aria-label="Zamknij menu"]')?.click();

    expect(drawer?.open).toBe(false);
  });
});
