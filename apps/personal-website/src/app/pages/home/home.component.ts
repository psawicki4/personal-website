import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent, DeferErrorComponent } from 'personal-website-components';
import { type Model, ModelViewerComponent } from 'personal-website-components/model-viewer';
import { mediaQuery } from 'utils';

@Component({
  selector: 'psa-home',
  imports: [CardComponent, DeferErrorComponent, ModelViewerComponent, TranslocoDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  protected readonly reducedMotion = mediaQuery('(prefers-reduced-motion: reduce)');

  protected readonly koi: Model = {
    url: 'assets/models/koi_fish.glb',
    scale: 0.3,
    turnedAround: true,
    glow: { strength: 0.01, radius: 0, threshold: 0.65 },
    reflections: 0.25,
    title: 'Koi Fish',
    author: '7PLUS',
    source: 'https://sketchfab.com/3d-models/koi-fish-236859b809984f52b70c94fd040b9c59',
    license: 'CC BY 4.0',
  };
}
