import { AG_GRID_LOCALE_EN, AG_GRID_LOCALE_PL } from '@ag-grid-community/locale';
import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AgGridAngular } from 'ag-grid-angular';
import {
  ClientSideRowModelModule,
  CsvExportModule,
  GridApi,
  GridOptions,
  GridState,
  GridStateModule,
  LocaleModule,
  NumberFilterModule,
  PaginationModule,
  TextFilterModule,
  themeQuartz,
} from 'ag-grid-community';
import { LangService, storage } from 'utils';
import { Country } from './country';
import { createColumns } from './country-columns';

const STORAGE_KEY = 'countriesTable';

/** It brings AG Grid along, so use it only in `@defer` blocks. */
@Component({
  selector: 'psa-countries-table',
  imports: [AgGridAngular, MatButton, TranslocoDirective],
  templateUrl: './countries-table.component.html',
  host: { class: 'flex flex-col gap-4' },
})
export class CountriesTableComponent {
  private readonly lang = inject(LangService).lang;
  private readonly transloco = inject(TranslocoService);

  readonly countries = input.required<Country[]>();
  readonly loading = input.required<boolean>();

  protected readonly api = signal<GridApi<Country> | undefined>(undefined);

  protected readonly modules = [
    ClientSideRowModelModule,
    CsvExportModule,
    GridStateModule,
    LocaleModule,
    NumberFilterModule,
    PaginationModule,
    TextFilterModule,
  ];

  protected readonly options = computed<GridOptions<Country>>(() => ({
    columnDefs: createColumns(this.lang(), (key) => this.transloco.translate(`GRID.${key}`)),
    // Formatted numbers would be texts for a spreadsheet that opens the exported file
    defaultColDef: { filter: true, flex: 1, useValueFormatterForExport: false },
    accentedSort: true,
    // Screen readers follow the order of the document and skip columns that are not in it
    ensureDomOrder: true,
    suppressColumnVirtualisation: true,
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 25, 50],
    initialState: readState(),
    localeText: this.lang() === 'pl' ? AG_GRID_LOCALE_PL : AG_GRID_LOCALE_EN,
    theme: themeQuartz.withParams({
      backgroundColor: '#242424',
      headerBackgroundColor: '#102f2f',
      foregroundColor: '#e0e3e2',
      accentColor: '#00dddd',
      cellHorizontalPadding: 10,
      fontFamily: ['Open Sans', 'Open Sans fallback', 'sans-serif'],
    }),
  }));

  protected saveState(state: GridState) {
    storage.set(STORAGE_KEY, JSON.stringify(state));
  }
}

/** The state of the table from the last visit. */
function readState(): GridState {
  try {
    return JSON.parse(storage.get(STORAGE_KEY) ?? '{}') as GridState;
  } catch {
    // Somebody has changed it by hand
    return {};
  }
}
