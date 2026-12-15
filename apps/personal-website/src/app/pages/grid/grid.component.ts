import { isPlatformBrowser } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject, PLATFORM_ID } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import {
  CardComponent,
  DeferErrorComponent,
  LandscapeOnlyComponent,
  LoadErrorComponent,
  SpinnerComponent,
} from 'personal-website-components';
import { CountriesTableComponent } from './countries-table.component';
import { parseCountries } from './country';

const COUNTRIES_URL =
  'https://countries.dev/countries?fields=name,capital,population,region,area,independent,languages';

@Component({
  selector: 'psa-grid',
  imports: [
    CardComponent,
    CountriesTableComponent,
    DeferErrorComponent,
    LandscapeOnlyComponent,
    LoadErrorComponent,
    SpinnerComponent,
    TranslocoDirective,
  ],
  templateUrl: './grid.component.html',
})
export class GridComponent {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // Countries loaded during the build would stay in the HTML until the next one
  protected readonly countries = httpResource(() => (this.isBrowser ? COUNTRIES_URL : undefined), {
    parse: parseCountries,
    defaultValue: [],
  });
}
