import { effect, inject, Injectable, Provider } from '@angular/core';
import {
  MAT_LUXON_DATE_ADAPTER_OPTIONS,
  MAT_LUXON_DATE_FORMATS,
  MatLuxonDateAdapterOptions,
  provideLuxonDateAdapter,
} from '@angular/material-luxon-adapter';
import { DateAdapter } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { TranslocoService } from '@jsverse/transloco';
import { LangService } from 'utils';

const DATE_FORMAT = 'yyyy-MM-dd';

const ADAPTER_OPTIONS: MatLuxonDateAdapterOptions = {
  useUtc: false,
  firstDayOfWeek: 1,
  defaultOutputCalendar: 'gregory',
};

/** Keeps the calendar in the language of the page. Angular Material has labels only in English. */
@Injectable()
class TranslatedDatepickerIntl extends MatDatepickerIntl {
  constructor() {
    super();
    const { lang } = inject(LangService);
    const transloco = inject(TranslocoService);
    const dateAdapter = inject(DateAdapter);

    effect(() => {
      dateAdapter.setLocale(lang());
      Object.assign(this, transloco.translateObject<Partial<MatDatepickerIntl>>('FORM.calendar', {}, lang()));
      this.changes.next();
    });
  }
}

export function provideDatepicker(): Provider[] {
  return [
    provideLuxonDateAdapter({
      parse: { dateInput: DATE_FORMAT },
      display: { ...MAT_LUXON_DATE_FORMATS.display, dateInput: DATE_FORMAT },
    }),
    { provide: MAT_LUXON_DATE_ADAPTER_OPTIONS, useValue: ADAPTER_OPTIONS },
    { provide: MatDatepickerIntl, useClass: TranslatedDatepickerIntl },
  ];
}
