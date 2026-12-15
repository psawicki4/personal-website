import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ListItemTemplateDirective } from './list-item-template.directive';
import { ListComponent } from './list.component';

const numbers = (count: number) => Array.from({ length: count }, (_, index) => index + 1);

@Component({
  imports: [ListComponent, ListItemTemplateDirective],
  template: `
    <lib-list
      label="Rooms"
      [items]="items()"
      [itemHeight]="50"
      [total]="1000"
      [(selected)]="selected"
      (fetchMore)="fetchMore()"
    >
      <ng-template [libListItemTemplate]="items()" let-item>Room {{ item }}</ng-template>
    </lib-list>
  `,
})
class TestHostComponent {
  readonly list = viewChild.required<ListComponent<number>>(ListComponent);

  readonly items = signal(numbers(100));
  readonly selected = signal<number | undefined>(undefined);
  readonly fetchMore = vi.fn();
}

describe('ListComponent', () => {
  // There is no layout and no scrolling in jsdom. Four items fit in this list.
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(200);
    Element.prototype.scrollTo = vi.fn();
  });

  async function createList() {
    const fixture = TestBed.createComponent(TestHostComponent);
    document.body.append(fixture.nativeElement as HTMLElement);
    const listbox = fixture.debugElement.query(By.css('[role=listbox]')).nativeElement as HTMLElement;
    const options = () => [...listbox.querySelectorAll('[role=option]')];
    await vi.waitFor(() => expect(options().length).toBeGreaterThan(0));

    return {
      host: fixture.componentInstance,
      listbox,
      options,
      option: (text: string) => options().find((option) => option.textContent.trim() === text) as HTMLElement,
      stable: () => fixture.whenStable(),
      press: (...keys: string[]) => {
        for (const key of keys) {
          listbox.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
        }
      },
    };
  }

  it('should keep only the visible items in the document', async () => {
    const { listbox, options } = await createList();

    expect(options().length).toBeLessThan(20);
    expect(listbox.querySelector<HTMLElement>('.cdk-virtual-scroll-spacer')?.style.height).toBe('5000px');
  });

  it('should tell assistive technologies its name and the position of every item', async () => {
    const { listbox, option } = await createList();

    expect(listbox.ariaLabel).toBe('Rooms');
    expect(option('Room 3').ariaPosInSet).toBe('3');
    expect(option('Room 3').ariaSetSize).toBe('1000');
    expect(listbox.getAttribute('aria-activedescendant')).toBe(option('Room 1').id);
  });

  it.each([
    { keys: ['ArrowDown', 'ArrowDown'], result: 3 },
    { keys: ['ArrowDown', 'ArrowUp'], result: 1 },
    { keys: ['ArrowUp'], result: 1 },
    { keys: ['PageDown'], result: 5 },
    { keys: ['PageDown', 'PageDown', 'PageUp'], result: 5 },
    { keys: ['End'], result: 100 },
    { keys: ['End', 'ArrowDown'], result: 100 },
    { keys: ['End', 'Home'], result: 1 },
  ])('should go to the item $result after $keys', async ({ keys, result }) => {
    const { host, press } = await createList();

    press(...keys);
    expect(host.selected()).toBeUndefined();

    press('Enter');
    expect(host.selected()).toBe(result);
  });

  it('should select an item with the space bar or a click', async () => {
    const { host, option, press, stable } = await createList();

    press('ArrowDown', ' ');
    await stable();
    expect(host.selected()).toBe(2);
    expect(option('Room 2').ariaSelected).toBe('true');

    option('Room 4').click();
    await stable();
    expect(host.selected()).toBe(4);
    expect(option('Room 2').ariaSelected).toBe('false');
    expect(option('Room 4').ariaSelected).toBe('true');
  });

  it('should leave shortcuts and other keys to the browser', async () => {
    const { host, listbox, press } = await createList();
    const isHandled = (init: KeyboardEventInit) =>
      !listbox.dispatchEvent(new KeyboardEvent('keydown', { ...init, cancelable: true }));

    expect(isHandled({ key: 'ArrowDown' })).toBe(true);
    expect(isHandled({ key: 'ArrowDown', altKey: true })).toBe(false);
    expect(isHandled({ key: 'Tab' })).toBe(false);

    press('Enter');
    expect(host.selected()).toBe(2);
  });

  it('should clear the selection when the parent does', async () => {
    const { host, option, stable } = await createList();
    option('Room 2').click();
    await stable();

    host.selected.set(undefined);
    await stable();

    expect(option('Room 2').ariaSelected).toBe('false');
  });

  it('should ask for more items when the last one is about to show up', async () => {
    const { host, listbox } = await createList();
    expect(host.fetchMore).not.toHaveBeenCalled();

    listbox.scrollTop = 4800;
    listbox.dispatchEvent(new Event('scroll'));

    await vi.waitFor(() => expect(host.fetchMore).toHaveBeenCalledOnce());
  });

  it('should take the focus', async () => {
    const { host, listbox } = await createList();

    host.list().focus();

    expect(document.activeElement).toBe(listbox);
  });
});
