import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatFormFieldHarness } from '@angular/material/form-field/testing';
import { MatIconRegistry } from '@angular/material/icon';
import { FakeMatIconRegistry } from '@angular/material/icon/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSelectHarness } from '@angular/material/select/testing';
import { TranslocoService } from '@jsverse/transloco';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import en from '../../../../../assets/i18n/en.json';
import pl from '../../../../../assets/i18n/pl.json';
import { SAMPLE_EDGES, SAMPLE_NODES } from '../sample-diagram';
import { FakeDiagram, provideFakeDiagram } from '../testing/fake-diagram';
import { DiagramPropertiesComponent } from './diagram-properties.component';

describe('DiagramPropertiesComponent', () => {
  let fixture: ComponentFixture<DiagramPropertiesComponent>;
  let loader: HarnessLoader;
  let diagram: FakeDiagram;

  const labels = async () => {
    const fields = await loader.getAllHarnesses(MatFormFieldHarness);
    return Promise.all(fields.map((field) => field.getLabel()));
  };
  const input = (label: string) => loader.getHarness(MatInputHarness.with({ label }));
  const value = async (label: string) => (await input(label)).getValue();
  const errors = async (label: string) =>
    (await loader.getHarness(MatFormFieldHarness.with({ floatingLabelText: label }))).getTextErrors();
  const save = async () => (await loader.getHarness(MatButtonHarness.with({ text: 'Aktualizuj' }))).click();
  const node = (id: string) => diagram.nodes().find((node) => node.id === id);
  const edge = (id: string) => diagram.edges().find((edge) => edge.id === id);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideFakeDiagram(),
        provideTranslocoTesting({ pl, en }),
        { provide: MatIconRegistry, useClass: FakeMatIconRegistry },
      ],
    });
    diagram = TestBed.inject(FakeDiagram);
    diagram.nodes.set(SAMPLE_NODES);
    diagram.edges.set(SAMPLE_EDGES);
    fixture = TestBed.createComponent(DiagramPropertiesComponent);
    document.body.append(fixture.nativeElement as HTMLElement);
    loader = TestbedHarnessEnvironment.loader(fixture);
  });

  // The colour picker needs one more task to open, and it fails when the form is already gone
  afterEach(() => new Promise((resolve) => setTimeout(resolve)));

  it('should ask for an element when there is not exactly one', async () => {
    const text = () => (fixture.nativeElement as HTMLElement).textContent.trim();

    for (const ids of [[], ['start', 'note'], ['start', 'start-verification']]) {
      await diagram.select(ids);
      await fixture.whenStable();

      expect(text()).toBe('Zaznacz element na diagramie, aby edytować jego właściwości.');
    }
  });

  it('should show only the properties that the element has', async () => {
    await diagram.select(['verification']);
    expect(await labels()).toEqual(['Etykieta', 'Kolor', 'X', 'Y']);

    await diagram.select(['note']);
    expect(await labels()).toEqual(['Etykieta', 'Notatka', 'X', 'Y']);

    await diagram.select(['start-verification']);
    expect(await labels()).toEqual(['Etykieta', 'Kolor', 'Szerokość linii', 'Styl linii']);
  });

  it('should change a node', async () => {
    await diagram.select(['verification']);
    await (await input('Etykieta')).setValue('Sprawdzenie');
    await (await input('Kolor')).setValue('#0f6135');
    await (await input('Y')).setValue('100');

    await save();

    expect(node('verification')?.data).toEqual({ label: 'Sprawdzenie', color: '#0f6135' });
    expect(node('verification')?.position).toEqual({ x: 300, y: 100 });
  });

  it('should move a group together with what is inside', async () => {
    await diagram.select(['analysis']);
    await (await input('X')).setValue('800');

    await save();

    expect(node('analysis')?.position).toEqual({ x: 800, y: 300 });
    expect(node('expert-opinion')?.position).toEqual({ x: 820, y: 360 });
    expect(node('rejection')?.position).toEqual({ x: 870, y: 550 });
  });

  it('should let default texts follow the language after another property is saved', async () => {
    await diagram.select(['note']);
    await (await input('Etykieta')).setValue('Uwaga');
    await save();

    TestBed.inject(TranslocoService).setActiveLang('en');

    expect(await value('Label')).toBe('Uwaga');
    expect(await value('Note')).toBe('High-quality photos of the damage are required.');
  });

  it('should keep what has been typed while the node is dragged', async () => {
    await diagram.select(['verification']);
    await (await input('Etykieta')).setValue('Jeszcze niezapisane');

    const dragged = node('verification');
    await diagram.moveNodesBy(dragged ? [dragged] : [], { x: 0.4, y: -30.2 });

    expect(await value('Etykieta')).toBe('Jeszcze niezapisane');
    expect([await value('X'), await value('Y')]).toEqual(['300', '500']);
  });

  it('should not save wrong values', async () => {
    await diagram.select(['verification']);
    await (await input('Etykieta')).setValue('');
    await (await input('Kolor')).setValue('czerwony');
    await (await input('X')).setValue('');

    await save();

    expect(await errors('Etykieta')).toEqual(['Wymagane']);
    expect(await errors('Kolor')).toEqual(['Nieprawidłowy format koloru']);
    expect(await errors('X')).toEqual(['Wymagane']);
    expect(await (await input('Etykieta')).isFocused()).toBe(true);
    expect(node('verification')?.data).toEqual(SAMPLE_NODES.find(({ id }) => id === 'verification')?.data);
  });

  it('should give every element a form of its own', async () => {
    await diagram.select(['verification']);
    await (await input('Etykieta')).setValue('');
    await save();

    await diagram.select(['rejection']);

    expect(await value('Etykieta')).toBe('Odrzucenie zgłoszenia');
    await (await input('Etykieta')).setValue('');
    expect(await errors('Etykieta')).toEqual([]);
  });

  it('should change a connection', async () => {
    await diagram.select(['start-verification']);
    await (await input('Etykieta')).setValue('');
    await (await input('Szerokość linii')).setValue('0');
    expect(await value('Kolor')).toBe('#3498db');

    await save();
    expect(await errors('Szerokość linii')).toEqual(['Minimalna wartość to 1']);

    await (await input('Szerokość linii')).setValue('4');
    await (await loader.getHarness(MatSelectHarness)).clickOptions({ text: 'Kropkowana' });
    await save();

    expect(edge('start-verification')?.data).toEqual({ label: '', color: '#3498db', width: 4, dashArray: '2 5' });
  });
});
