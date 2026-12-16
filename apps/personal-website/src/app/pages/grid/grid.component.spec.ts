import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, input, PLATFORM_ID } from '@angular/core';
import { ComponentFixture, DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { CountriesTableComponent } from './countries-table.component';
import { Country } from './country';
import { GridComponent } from './grid.component';

const POLAND = {
  name: 'Poland',
  capital: 'Warsaw',
  region: 'Europe',
  population: 37_950_802,
  area: 312_679,
  independent: true,
  languages: [{ name: 'Polish' }],
};

/** Writes down what the real table would show. */
@Component({
  selector: 'psa-countries-table',
  template: `{{ loading() ? 'loading' : countries()[0]?.name }}`,
})
class FakeCountriesTableComponent {
  readonly countries = input.required<Country[]>();
  readonly loading = input.required<boolean>();
}

describe('GridComponent', () => {
  let fixture: ComponentFixture<GridComponent>;

  const element = () => fixture.nativeElement as HTMLElement;
  const table = () => element().querySelector('psa-countries-table')?.textContent.trim();
  const request = () => TestBed.inject(HttpTestingController).expectOne(({ url }) => url.includes('countries.dev'));

  async function createPage() {
    fixture = TestBed.createComponent(GridComponent);
    fixture.detectChanges();
    const [deferredTable] = await fixture.getDeferBlocks();
    await deferredTable?.render(DeferBlockState.Complete);
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideHttpClient(), provideHttpClientTesting(), provideTranslocoTesting()],
    })
      .overrideComponent(GridComponent, {
        remove: { imports: [CountriesTableComponent] },
        add: { imports: [FakeCountriesTableComponent] },
      })
      .compileComponents()
  );

  it('should show countries in the table', async () => {
    await createPage();
    expect(table()).toBe('loading');

    request().flush([POLAND]);
    await fixture.whenStable();

    expect(table()).toBe('Poland');
  });

  it.each([null, undefined])('should accept a country without a capital and an area (%s)', async (missing) => {
    await createPage();

    request().flush([{ ...POLAND, capital: missing, area: missing }]);
    await fixture.whenStable();

    expect(table()).toBe('Poland');
  });

  it('should let people try again when countries fail to load', async () => {
    await createPage();
    request().flush(null, { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();
    expect(table()).toBeUndefined();

    element().querySelector<HTMLButtonElement>('lib-load-error button')?.click();
    fixture.detectChanges();
    request().flush([POLAND]);
    await fixture.whenStable();

    expect(element().querySelector('lib-load-error')).toBeNull();
  });

  it('should not trust an answer of an unexpected shape', async () => {
    await createPage();
    request().flush([{ ...POLAND, languages: 'Polish' }]);
    await fixture.whenStable();

    expect(element().querySelector('lib-load-error')).not.toBeNull();
  });

  it('should not load countries on the server', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    await createPage();

    expect(TestBed.inject(HttpTestingController).match(() => true)).toEqual([]);
  });
});
