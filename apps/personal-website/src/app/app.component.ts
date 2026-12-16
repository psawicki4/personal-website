import { afterNextRender, ApplicationRef, Component, inject, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { inject as injectAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { HeaderComponent, MenuComponent } from 'personal-website-components';
import { LangService } from 'utils';
import { MenuDrawerComponent } from './menu-drawer.component';

@Component({
  selector: 'psa-root',
  imports: [HeaderComponent, MenuComponent, MenuDrawerComponent, RouterLink, RouterOutlet, TranslocoDirective],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly application = inject(ApplicationRef);
  private readonly langService = inject(LangService);

  protected readonly year = new Date().getFullYear();
  /** Angular repeats the clicks made before this moment, but loses those in a part of the page hydrated earlier. */
  protected readonly started = signal(false);

  constructor() {
    afterNextRender(() => {
      void this.application.whenStable().then(() => this.started.set(true));
      this.langService.initLanguage();
      injectAnalytics();
      injectSpeedInsights();
    });
  }
}
