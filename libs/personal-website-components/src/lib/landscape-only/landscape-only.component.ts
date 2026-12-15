import { Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';

/**
 * Asks people who hold a phone upright to turn it, because the content needs more width.
 * CSS alone decides about it, so the page from the server is already right.
 */
@Component({
  selector: 'lib-landscape-only',
  imports: [MatIcon, TranslocoDirective],
  templateUrl: './landscape-only.component.html',
  host: { class: 'flex flex-col' },
})
export class LandscapeOnlyComponent {}
