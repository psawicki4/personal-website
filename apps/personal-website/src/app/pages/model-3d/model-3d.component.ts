import { Component, linkedSignal, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSlider, MatSliderThumb } from '@angular/material/slider';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent, DeferErrorComponent, SpinnerComponent } from 'personal-website-components';
import { ModelViewerComponent } from 'personal-website-components/model-viewer';
import { mediaQuery } from 'utils';
import { models } from './models';

@Component({
  selector: 'psa-model-3d',
  imports: [
    CardComponent,
    DeferErrorComponent,
    MatButton,
    MatSlideToggle,
    MatSlider,
    MatSliderThumb,
    ModelViewerComponent,
    SpinnerComponent,
    TranslocoDirective,
  ],
  templateUrl: './model-3d.component.html',
  styleUrl: './model-3d.component.scss',
})
export class Model3DComponent {
  private readonly reducedMotion = mediaQuery('(prefers-reduced-motion: reduce)');

  protected readonly models = models;
  protected readonly selected = signal(models[0]);
  // Off at the start for people who asked their system for less motion
  protected readonly rotation = linkedSignal(() => !this.reducedMotion());
  protected readonly animation = linkedSignal(() => !this.reducedMotion());
  protected readonly lightIntensity = signal(5);
  protected readonly glow = signal(true);
}
