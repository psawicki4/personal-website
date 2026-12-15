import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { reloadPage } from 'utils';
import { LoadErrorComponent } from '../load-error/load-error.component';

/** For `@error` blocks: tells that a part of the page didn't load. `@defer` never tries again, so the page has to. */
@Component({
  selector: 'lib-defer-error',
  imports: [LoadErrorComponent, TranslocoDirective],
  template: `<lib-load-error *transloco="let t" (retry)="reloadPage()">{{ t('load-error') }}</lib-load-error>`,
  host: { class: 'contents' },
})
export class DeferErrorComponent {
  protected readonly reloadPage = reloadPage;
}
