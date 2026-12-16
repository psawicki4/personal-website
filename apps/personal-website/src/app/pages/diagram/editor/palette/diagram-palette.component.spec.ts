import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideNgDiagram } from 'ng-diagram';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../../../../assets/i18n/en.json';
import pl from '../../../../../assets/i18n/pl.json';
import { FakeDiagram, provideFakeDiagram } from '../testing/fake-diagram';
import { DiagramPaletteComponent } from './diagram-palette.component';

class FakeResizeObserver {
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly disconnect = vi.fn();
}

describe('DiagramPaletteComponent', () => {
  let fixture: ComponentFixture<DiagramPaletteComponent>;
  let diagram: FakeDiagram;

  const buttons = () => [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[role=button]')];
  const names = () => buttons().map(({ ariaLabel }) => ariaLabel);
  const texts = () => buttons().map((button) => button.querySelector('.item')?.textContent);
  const button = (name: string) => buttons()[names().indexOf(name)];

  beforeEach(async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    TestBed.configureTestingModule({
      providers: [provideNgDiagram(), provideFakeDiagram(), provideTranslocoTesting({ pl, en })],
    });
    diagram = TestBed.inject(FakeDiagram);
    fixture = TestBed.createComponent(DiagramPaletteComponent);
    await fixture.whenStable();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should name the elements in the language of the page', async () => {
    expect(names()).toEqual(['Proces', 'Decyzja', 'Wejście/wyjście', 'Grupa', 'Notatka']);
    expect(texts()).toEqual(names());

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(names()).toEqual(['Process', 'Decision', 'Input/output', 'Group', 'Note']);
    expect(texts()).toEqual(names());
  });

  it('should add and select the clicked element where it can be seen', async () => {
    diagram.viewport.set({ x: -100, y: 50, scale: 0.5 });

    button('Decyzja')?.click();
    await fixture.whenStable();

    expect(diagram.selection().nodes).toEqual([
      expect.objectContaining({
        type: 'decision',
        data: { label: { key: 'DIAGRAM.palette.decision' }, color: '#27282b' },
        position: { x: 296, y: 28 },
      }),
    ]);
  });

  it('should not hide an element under the next one', async () => {
    button('Proces')?.click();
    await fixture.whenStable();
    button('Notatka')?.click();
    await fixture.whenStable();

    expect(diagram.nodes().map(({ position }) => position)).toEqual([
      { x: 48, y: 64 },
      { x: 78, y: 94 },
    ]);
    expect(diagram.selection().nodes.map(({ type }) => type)).toEqual(['note']);
  });

  it('should add elements with the keyboard, like a button', async () => {
    button('Proces')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true });
    button('Grupa')?.dispatchEvent(space);
    await fixture.whenStable();

    expect(diagram.nodes().map(({ type }) => type)).toEqual(['process', 'group']);
    // Otherwise the page would scroll
    expect(space.defaultPrevented).toBe(true);
  });
});
