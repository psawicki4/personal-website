import { CdkFixedSizeVirtualScroll, CdkVirtualForOf, CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, contentChild, input, OnDestroy, output, viewChild } from '@angular/core';
import { MatRipple } from '@angular/material/core';
import { auditTime, filter, map, pairwise, Subscription } from 'rxjs';
import { ListItemTemplateDirective } from 'utils';

@Component({
  selector: 'lib-list',
  imports: [CdkVirtualScrollViewport, CdkFixedSizeVirtualScroll, CdkVirtualForOf, NgTemplateOutlet, MatRipple],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
})
export class ListComponent<T> implements AfterViewInit, OnDestroy {
  subscription: Subscription | undefined;
  selectedItem: T | undefined;
  focusableIndex = 0;
  readonly data = input<T[]>([]);
  readonly itemHeight = input(0);
  readonly fetchMore = output();
  readonly selected = output<T>();
  readonly listItemTemplateRef = contentChild<ListItemTemplateDirective<T>>(ListItemTemplateDirective);
  readonly viewport = viewChild.required<CdkVirtualScrollViewport>('viewport');

  ngAfterViewInit() {
    this.subscription = this.viewport()
      .elementScrolled()
      .pipe(
        map(() => this.viewport().measureScrollOffset('bottom')),
        pairwise(),
        filter(([y1, y2]) => y2 < y1 && y2 < this.itemHeight() * 2),
        // throttleTime causing scroll jams on fast scroll
        auditTime(50)
      )
      .subscribe(() => {
        this.fetchMore.emit();
      });
  }

  selectItem(item: T) {
    this.selectedItem = item;
    this.selected.emit(item);
  }

  changeFocus(index: number) {
    const item = document.getElementById(index.toString());
    if (item) {
      item.focus();
      this.focusableIndex = index;
    }
  }

  trackBy(i: number) {
    return i;
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }
}
