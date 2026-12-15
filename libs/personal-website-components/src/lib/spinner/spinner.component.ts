import { Component } from '@angular/core';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { TranslocoDirective } from '@jsverse/transloco';

/** Tells that something is loading, in the middle of a flex or grid container. */
@Component({
  selector: 'lib-spinner',
  imports: [MatProgressSpinner, TranslocoDirective],
  template: `<mat-spinner *transloco="let t" diameter="40" [aria-label]="t('loading')" />`,
  host: { class: 'm-auto' },
})
export class SpinnerComponent {}
