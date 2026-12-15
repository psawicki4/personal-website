import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CountriesTableComponent } from './countries-table.component';
import { Country } from './country';

const POLAND: Country = {
  name: 'Poland',
  capital: 'Warsaw',
  region: 'Europe',
  population: 37_950_802,
  area: 312_679,
  independent: true,
  languages: [{ name: 'Polish' }],
};
const BOUVET: Country = {
  name: 'Bouvet Island',
  region: 'Antarctic Ocean',
  population: 0,
  independent: false,
  languages: [{ name: 'Norwegian' }, { name: 'Norwegian Bokmål' }],
};

describe('CountriesTableComponent', () => {
  let saved: Map<string, string>;

  async function createTable() {
    const fixture = TestBed.createComponent(CountriesTableComponent);
    fixture.componentRef.setInput('countries', [POLAND, BOUVET]);
    fixture.componentRef.setInput('loading', false);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    const texts = (selector: string) => Array.from(element.querySelectorAll(selector), (cell) => cell.textContent);

    return {
      fixture,
      element,
      names: () => texts('[role=gridcell][col-id=name]'),
      row: (index: number) => texts(`[role=row][row-index="${index}"] [role=gridcell]`).slice(0, -1),
    };
  }

  beforeEach(() => {
    saved = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => saved.set(key, value),
    });
    TestBed.configureTestingModule({
      providers: [provideTranslocoTesting({ pl: { GRID: { 'reset-state': 'Reset' } } })],
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should write numbers the way the current language does', async () => {
    const { fixture, row } = await createTable();
    expect(row(0)).toEqual(['Poland', 'Warsaw', 'Europe', '37\u00a0950\u00a0802', '312\u00a0679 km²', 'Polish']);

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(row(0)).toEqual(['Poland', 'Warsaw', 'Europe', '37,950,802', '312,679 km²', 'Polish']);
  });

  it('should tell missing data from zero', async () => {
    const { row } = await createTable();

    expect(row(1)).toEqual(['Bouvet Island', '–', 'Antarctic Ocean', '0', '–', 'Norwegian, Norwegian Bokmål']);
  });

  it('should remember its state until it is reset', async () => {
    const firstVisit = await createTable();
    firstVisit.element.querySelector<HTMLElement>('.ag-header-cell[col-id=name] .ag-header-cell-label')?.click();
    await vi.waitFor(() => expect(firstVisit.names()).toEqual(['Bouvet Island', 'Poland']));
    await vi.waitFor(() => expect(saved.get('countriesTable')).toContain('asc'));
    firstVisit.fixture.destroy();

    const secondVisit = await createTable();
    expect(secondVisit.names()).toEqual(['Bouvet Island', 'Poland']);

    const reset = secondVisit.element.querySelector('button');
    await vi.waitFor(() => expect(reset?.disabled).toBe(false));
    reset?.click();
    await vi.waitFor(() => expect(secondVisit.names()).toEqual(['Poland', 'Bouvet Island']));
  });

  it('should ignore a damaged state', async () => {
    saved.set('countriesTable', '{"sort":');

    const { names } = await createTable();

    expect(names()).toEqual(['Poland', 'Bouvet Island']);
  });
});
