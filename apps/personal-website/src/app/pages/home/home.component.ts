import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent } from 'personal-website-components';
import { type Model, ModelViewerComponent } from 'personal-website-components/model-viewer';
import { mediaQuery } from 'utils';

@Component({
  selector: 'psa-home',
  imports: [CardComponent, ModelViewerComponent, TranslocoDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly reducedMotion = mediaQuery('(prefers-reduced-motion: reduce)');

  protected readonly rock: Model = {
    url: 'assets/models/stylized_rock.glb',
    scale: 0.34,
    title: 'Stylized rock',
    author: 'Coffeek',
    source: 'https://skfb.ly/ovEzD',
    license: 'CC BY-NC 4.0',
  };
}
