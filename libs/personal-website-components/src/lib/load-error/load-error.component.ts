import { Component, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslocoDirective } from '@jsverse/transloco';

/** Tells what failed to load and lets people try again. */
@Component({
  selector: 'lib-load-error',
  imports: [MatButton, TranslocoDirective],
  template: `
    <p><ng-content /></p>
    <button *transloco="let t" type="button" matButton="outlined" (click)="retry.emit()">{{ t('try-again') }}</button>
  `,
  host: { role: 'alert', class: 'm-auto flex flex-col gap-4 items-center text-center' },
})
export class LoadErrorComponent {
  readonly retry = output();
}
