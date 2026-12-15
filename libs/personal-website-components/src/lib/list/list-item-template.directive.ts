import { Directive, inject, input, TemplateRef } from '@angular/core';

/** Template of an item in `lib-list`, for example `<ng-template [libListItemTemplate]="rooms()" let-room>`. */
@Directive({
  selector: 'ng-template[libListItemTemplate]',
})
export class ListItemTemplateDirective<T> {
  /** Used only to tell the compiler what type the items have. */
  readonly items = input.required<T[]>({ alias: 'libListItemTemplate' });

  readonly templateRef = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  static ngTemplateContextGuard<T>(_: ListItemTemplateDirective<T>, _context: unknown): _context is { $implicit: T } {
    return true;
  }
}
