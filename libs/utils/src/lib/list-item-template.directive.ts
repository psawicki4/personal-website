import { Directive, inject, TemplateRef } from '@angular/core';

@Directive({
  selector: '[libListItemTemplate]',
})
export class ListItemTemplateDirective<T> {
  readonly templateRef = inject<TemplateRef<{ $implicit: T }>>(TemplateRef);

  static ngTemplateContextGuard<T>(_dir: ListItemTemplateDirective<T>, _ctx: unknown): _ctx is { $implicit: T } {
    return true;
  }
}
