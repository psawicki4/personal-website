import { Component } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent } from 'personal-website-components';

@Component({
  selector: 'psa-not-found',
  imports: [CardComponent, MatAnchor, RouterLink, TranslocoDirective],
  templateUrl: './not-found.component.html',
})
export class NotFoundComponent {}
