import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent, HomeThreeComponent } from 'personal-website-components';

@Component({
  selector: 'psa-home',
  imports: [CardComponent, HomeThreeComponent, TranslocoDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {}
