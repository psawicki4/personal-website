import { hasModifierKey } from '@angular/cdk/keycodes';
import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChild, input, model, output, signal, viewChild } from '@angular/core';
import { MatRipple } from '@angular/material/core';
import { ListItemTemplateDirective } from './list-item-template.directive';

let nextId = 0;

/**
 * A list of any length, which keeps only the visible items in the document.
 *
 * The focus stays on the whole list, because the focused item could disappear while scrolling. The active item is
 * announced through `aria-activedescendant`: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
 */
@Component({
  selector: 'lib-list',
  imports: [CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport, MatRipple, NgTemplateOutlet],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
})
export class ListComponent<T> {
  readonly label = input.required<string>();
  readonly items = input.required<T[]>();
  /** In pixels, with the space between items. */
  readonly itemHeight = input.required<number>();
  /** The number of all items, also those that are not loaded yet. */
  readonly total = input<number>();
  readonly selected = model<T>();

  /** The last of the loaded items is about to show up. */
  readonly fetchMore = output();

  private readonly id = `lib-list-${nextId++}`;
  private readonly viewport = viewChild.required(CdkVirtualScrollViewport);
  private readonly renderedItems = signal({ start: 0, end: 0 });

  protected readonly itemTemplate = contentChild.required<ListItemTemplateDirective<T>>(ListItemTemplateDirective);
  protected readonly activeIndex = signal(0);
  protected readonly activeItemId = computed(() => {
    const { start, end } = this.renderedItems();
    const index = this.activeIndex();
    return index >= start && index < end ? this.itemId(index) : undefined;
  });

  focus() {
    this.viewport().elementRef.nativeElement.focus();
  }

  protected itemId(index: number) {
    return `${this.id}-${index}`;
  }

  // Keeps the elements when their data changes
  protected trackByIndex(index: number) {
    return index;
  }

  protected select(index: number) {
    this.activeIndex.set(index);
    this.selected.set(this.items()[index]);
  }

  protected onScroll() {
    const renderedItems = this.viewport().getRenderedRange();
    this.renderedItems.set(renderedItems);

    if (renderedItems.end === this.items().length) {
      this.fetchMore.emit();
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    const target = this.keyTarget(event.key);
    if (target === undefined || hasModifierKey(event)) {
      return;
    }
    event.preventDefault();

    const index = Math.max(0, Math.min(target, this.items().length - 1));
    this.activeIndex.set(index);
    this.scrollTo(index);
    if (event.key === 'Enter' || event.key === ' ') {
      this.select(index);
    }
  }

  /** The index of the item that a key leads to. */
  private keyTarget(key: string) {
    const index = this.activeIndex();
    const page = Math.floor(this.viewport().getViewportSize() / this.itemHeight());

    const targets: Partial<Record<string, number>> = {
      Enter: index,
      ' ': index,
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      PageDown: index + page,
      PageUp: index - page,
      Home: 0,
      End: this.items().length - 1,
    };
    return targets[key];
  }

  /** Scrolls only as far as it takes to show the whole item. */
  private scrollTo(index: number) {
    const viewport = this.viewport();
    const top = index * this.itemHeight();
    const bottom = top + this.itemHeight() - viewport.getViewportSize();

    viewport.scrollToOffset(Math.max(bottom, Math.min(top, viewport.measureScrollOffset('top'))));
  }
}
