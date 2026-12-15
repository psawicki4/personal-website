import { afterNextRender, Component, inject } from '@angular/core';
import { MatSidenav, MatSidenavContainer, MatSidenavContent } from '@angular/material/sidenav';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { inject as injectAnalytics } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { HeaderComponent, MenuComponent } from 'personal-website-components';
import { LangService } from 'utils';

@Component({
  selector: 'psa-root',
  imports: [
    HeaderComponent,
    MatSidenav,
    MatSidenavContainer,
    MatSidenavContent,
    MenuComponent,
    RouterLink,
    RouterOutlet,
    TranslocoDirective,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  private readonly langService = inject(LangService);

  protected readonly year = new Date().getFullYear();

  constructor() {
    afterNextRender(() => {
      this.langService.initLanguage();
      injectAnalytics();
      injectSpeedInsights();
    });
  }
}
