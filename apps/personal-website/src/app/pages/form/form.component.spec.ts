import { HarnessLoader, TestKey } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatAutocompleteHarness } from '@angular/material/autocomplete/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatCheckboxHarness } from '@angular/material/checkbox/testing';
import { MatChipInputHarness, MatChipRowHarness } from '@angular/material/chips/testing';
import { MATERIAL_ANIMATIONS } from '@angular/material/core';
import { MatDatepickerInputHarness } from '@angular/material/datepicker/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { FakeMatIconRegistry } from '@angular/material/icon/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatRadioButtonHarness } from '@angular/material/radio/testing';
import { MatSliderHarness } from '@angular/material/slider/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import en from '../../../assets/i18n/en.json';
import pl from '../../../assets/i18n/pl.json';
import { FormComponent } from './form.component';
import { Pet } from './pet';

describe('FormComponent', () => {
  let fixture: ComponentFixture<FormComponent>;
  let page: HTMLElement;
  let loader: HarnessLoader;
  /** Dialogs, messages and options are rendered outside of the component. */
  let rootLoader: HarnessLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideTranslocoTesting({ pl, en }),
        { provide: MatIconRegistry, useClass: FakeMatIconRegistry },
        { provide: MATERIAL_ANIMATIONS, useValue: { animationsDisabled: true } },
      ],
    });
    fixture = TestBed.createComponent(FormComponent);
    page = fixture.nativeElement as HTMLElement;
    document.body.append(page);
    loader = TestbedHarnessEnvironment.loader(fixture);
    rootLoader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  afterEach(() => vi.useRealTimers());

  const choose = async (petType: string) =>
    (await loader.getHarness(MatRadioButtonHarness.with({ label: petType }))).check();
  const click = async (name: string) => (await rootLoader.getHarness(MatButtonHarness.with({ text: name }))).click();
  const field = (label: string) => loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: label }));
  const input = (label: string) => loader.getHarness(MatInputHarness.with({ label }));
  const errors = async (label: string) => (await field(label)).getTextErrors();
  const setBirthday = async (date: string) => (await loader.getHarness(MatDatepickerInputHarness)).setValue(date);
  const message = async () => (await rootLoader.getHarness(MatSnackBarHarness)).getMessage();
  const model = () => JSON.parse(page.querySelector('pre')?.textContent ?? '') as Pet;

  /** The first of January has already passed in every time zone. */
  const newYear = (yearsAgo: number) => `${new Date().getFullYear() - yearsAgo}-01-01`;

  it('should show the fields of a cat after a cat is chosen', async () => {
    expect(await loader.getAllHarnesses(MatFormFieldHarness)).toHaveLength(0);

    await choose('kot');

    expect(await loader.getAllHarnesses(MatFormFieldHarness)).not.toHaveLength(0);
    expect(model().petType).toBe('cat');
  });

  it('should talk the visitor out of a dog', async () => {
    await choose('pies');
    const dialog = await rootLoader.getHarness(MatDialogHarness);
    expect(await dialog.getContentText()).toBe('Lepiej wybierz kota');

    await click('No dobrze...');

    expect(await rootLoader.getAllHarnesses(MatDialogHarness)).toHaveLength(0);
    expect(await (await loader.getHarness(MatRadioButtonHarness.with({ label: 'kot' }))).isChecked()).toBe(true);
  });

  it('should count the age from the birthday', async () => {
    await choose('kot');

    await setBirthday(newYear(3));

    expect(await (await input('Wiek')).getValue()).toBe('3');
    expect(await errors('Data urodzin (jeśli znana)')).toEqual([]);
  });

  it('should point at the birthday when it does not match the age', async () => {
    await choose('kot');
    await setBirthday(newYear(3));
    await (await loader.getHarness(MatDatepickerInputHarness)).blur();

    await (await input('Wiek')).setValue('10');

    expect(await errors('Data urodzin (jeśli znana)')).toEqual(['Data urodzin nie zgadza się z podanym wiekiem']);
  });

  it('should not count the age from a wrong date', async () => {
    // "20" typed as the beginning of a year is also an hour that has already passed
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 5, 1, 21) });
    await choose('kot');
    const birthday = await loader.getHarness(MatDatepickerInputHarness);

    await birthday.setValue('2028-01-01');
    await birthday.blur();
    expect(await errors('Data urodzin (jeśli znana)')).toEqual(['Data urodzin nie może być z przyszłości']);

    for (const text of ['wczoraj', '20', '20:30', '2020', '2020-13-01']) {
      await birthday.setValue(text);
      expect(await errors('Data urodzin (jeśli znana)')).toEqual(['Błędny format daty (YYYY-MM-DD)']);
    }
    expect(model().cat.age).toBeNull();
  });

  it('should announce that the cat is not beautiful enough', async () => {
    await choose('kot');
    const beauty = await (await loader.getHarness(MatSliderHarness)).getEndThumb();
    const messageId = await (await beauty.host()).getAttribute('aria-describedby');
    const message = page.querySelector(`#${messageId}`);
    // Screen readers announce only the changes in an element that was there before
    expect(message?.ariaLive).toBe('polite');
    expect(message?.textContent).toBe('');

    await beauty.setValue(4);

    expect(message?.textContent).toBe('Piękno kota nie może wynosić poniżej 5');
  });

  it('should find breeds by their names in the language of the page', async () => {
    await choose('kot');
    const purebred = await loader.getHarness(MatCheckboxHarness.with({ label: 'Rasowy' }));
    await purebred.check();
    const breed = await loader.getHarness(MatAutocompleteHarness);

    await breed.enterText('LEŚ');
    const options = await breed.getOptions();
    expect(await Promise.all(options.map((option) => option.getText()))).toEqual(['Kot Norweski Leśny']);

    await options[0]?.click();
    expect(model().cat.breed).toBe('norwegian-forest');

    TestBed.inject(TranslocoService).setActiveLang('en');
    expect(await breed.getValue()).toBe('Norwegian Forest Cat');

    await purebred.uncheck();
    expect(model().cat.breed).toBeNull();
  });

  it('should keep a list of toys without repetitions', async () => {
    await choose('kot');
    const newToy = await loader.getHarness(MatChipInputHarness);
    for (const toy of ['Wędka', ' Kłębek ', 'Wędka', ' ']) {
      await newToy.setValue(toy);
      await newToy.sendSeparatorKey(TestKey.ENTER);
    }
    expect(model().cat.toys).toEqual(['Wędka', 'Kłębek']);

    page.querySelector<HTMLElement>('button[aria-label="Usuń zabawkę: Wędka"]')?.click();

    expect(await loader.getAllHarnesses(MatChipRowHarness)).toHaveLength(1);
    expect(model().cat.toys).toEqual(['Kłębek']);
  });

  it('should lead to the first wrong field when the form is not ready', async () => {
    await choose('kot');
    await (await input('Imię')).setValue('Mruczek');

    await click('Sprawdź');

    expect(await message()).toBe('Formularz zawiera błędy. Popraw dane, aby kontynuować.');
    expect(await errors('Wiek')).toEqual(['Pole wymagane']);
    expect(await (await input('Wiek')).isFocused()).toBe(true);
  });

  it('should confirm that the form is ready', async () => {
    await choose('kot');
    await (await input('Imię')).setValue('Mruczek');
    await (await input('Wiek')).setValue('3');

    await click('Sprawdź');

    expect(await message()).toBe('Gotowe, Mruczek chce się pobawić!');
  });

  it('should start from the beginning after a reset', async () => {
    await choose('kot');
    await (await input('Imię')).setValue('Mruczek');
    await click('Sprawdź');

    await click('Resetuj');
    expect(await loader.getAllHarnesses(MatFormFieldHarness)).toHaveLength(0);
    expect(model().petType).toBe('');

    await choose('kot');
    expect(await (await input('Imię')).getValue()).toBe('');
    expect(await errors('Wiek')).toEqual([]);
  });

  it('should translate the calendar', async () => {
    await choose('kot');
    const calendarButton = page.querySelector('mat-datepicker-toggle button');
    expect(calendarButton?.ariaLabel).toBe('Otwórz kalendarz');

    TestBed.inject(TranslocoService).setActiveLang('en');
    await fixture.whenStable();

    expect(calendarButton?.ariaLabel).toBe('Open calendar');
  });
});
