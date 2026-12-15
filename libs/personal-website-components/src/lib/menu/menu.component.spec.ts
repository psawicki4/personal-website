import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatNavListHarness } from '@angular/material/list/testing';
import { provideRouter, Router } from '@angular/router';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MenuComponent } from './menu.component';

@Component({ template: '' })
class PageComponent {}

describe('MenuComponent', () => {
  let fixture: ComponentFixture<MenuComponent>;
  let menu: MatNavListHarness;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: PageComponent }]),
        provideTranslocoTesting({ pl: { MENU: { home: 'Start', form: 'Formularz' } } }),
      ],
    });
    fixture = TestBed.createComponent(MenuComponent);
    menu = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatNavListHarness);
  });

  it('should link to the pages', async () => {
    const items = await menu.getItems();
    const links = await Promise.all(items.map((item) => item.getHref()));

    expect(links).toEqual(['/', '/model-3d', '/diagram', '/form', '/grid', '/list']);
  });

  it('should mark only the open page', async () => {
    await TestBed.inject(Router).navigateByUrl('/form');
    await fixture.whenStable();

    const current = (fixture.nativeElement as HTMLElement).querySelectorAll('[aria-current="page"]');
    expect(Array.from(current, (link) => link.textContent.trim())).toEqual(['Formularz']);
  });

  it('should tell the parent that a page was chosen', async () => {
    const navigate = vi.fn();
    fixture.componentInstance.navigate.subscribe(navigate);

    const [home] = await menu.getItems({ fullText: 'Start' });
    await home?.click();

    expect(navigate).toHaveBeenCalledOnce();
  });
});
