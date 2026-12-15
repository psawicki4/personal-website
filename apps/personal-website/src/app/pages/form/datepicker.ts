import { effect, inject, Injectable, Provider } from '@angular/core';
import {
  LuxonDateAdapter,
  MAT_LUXON_DATE_ADAPTER_OPTIONS,
  MAT_LUXON_DATE_FORMATS,
  MatLuxonDateAdapterOptions,
} from '@angular/material-luxon-adapter';
import { DateAdapter, MAT_DATE_FORMATS, MatDateFormats } from '@angular/material/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { TranslocoService } from '@jsverse/transloco';
import { DateTime } from 'luxon';
import { LangService } from 'utils';

const DATE_FORMAT = 'yyyy-MM-dd';

const DATE_FORMATS: MatDateFormats = {
  parse: { dateInput: DATE_FORMAT },
  display: { ...MAT_LUXON_DATE_FORMATS.display, dateInput: DATE_FORMAT },
};

const ADAPTER_OPTIONS: MatLuxonDateAdapterOptions = {
  useUtc: false,
  firstDayOfWeek: 1,
  defaultOutputCalendar: 'gregory',
};

/** Accepts only whole dates. Otherwise "20", the beginning of a typed year, would mean today at 20:00. */
@Injectable()
class WholeDateAdapter extends LuxonDateAdapter {
  override parse(value: unknown) {
    return typeof value === 'string' && value ? DateTime.fromFormat(value, DATE_FORMAT) : null;
  }
}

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
    { provide: DateAdapter, useClass: WholeDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: DATE_FORMATS },
    { provide: MAT_LUXON_DATE_ADAPTER_OPTIONS, useValue: ADAPTER_OPTIONS },
    { provide: MatDatepickerIntl, useClass: TranslatedDatepickerIntl },
  ];
}
