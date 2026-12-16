import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, input } from '@angular/core';
import { ComponentFixture, DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatSlideToggleHarness } from '@angular/material/slide-toggle/testing';
import { MatSliderHarness } from '@angular/material/slider/testing';
import { Model, ModelViewerComponent } from 'personal-website-components/model-viewer';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Model3DComponent } from './model-3d.component';

/** Writes down what the real viewer would draw. */
@Component({
  selector: 'lib-model-viewer',
  template: `{{ model().title }}, rotation {{ rotationSpeed() }}, animated {{ animated() }}, light
    {{ lightIntensity() }}, glow {{ glow() }}`,
})
class FakeModelViewerComponent {
  readonly model = input.required<Model>();
  readonly rotationSpeed = input.required<number>();
  readonly animated = input.required<boolean>();
  readonly lightIntensity = input.required<number>();
  readonly glow = input.required<boolean>();
}

describe('Model3DComponent', () => {
  async function createPage({ reducedMotion = false } = {}) {
    vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: reducedMotion }));

    const fixture = TestBed.createComponent(Model3DComponent);
    await fixture.whenStable();
    const [deferredViewer] = await fixture.getDeferBlocks();
    await deferredViewer?.render(DeferBlockState.Complete);
    return { fixture, loader: TestbedHarnessEnvironment.loader(fixture) };
  }

  const viewer = ({ nativeElement }: ComponentFixture<unknown>) =>
    (nativeElement as HTMLElement).querySelector('lib-model-viewer')?.textContent;

  beforeEach(() =>
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideTranslocoTesting({ pl: { MODEL_3D: { sea_turtle: 'Żółw', hover_bike: 'Sci-fi', glow: 'Poświata' } } }),
      ],
    })
      .overrideComponent(Model3DComponent, {
        remove: { imports: [ModelViewerComponent] },
        add: { imports: [FakeModelViewerComponent] },
      })
      .compileComponents()
  );

  afterEach(() => vi.unstubAllGlobals());

  it('should show the chosen model', async () => {
    const { fixture, loader } = await createPage();
    expect(viewer(fixture)).toContain('Stylized WW1 Plane');

    const turtle = await loader.getHarness(MatButtonHarness.with({ text: 'Żółw' }));
    await turtle.click();

    expect(viewer(fixture)).toContain('Sea Turtle Lowpoly Animated');
    const pressed = await loader.getAllHarnesses(MatButtonHarness.with({ selector: '[aria-pressed=true]' }));
    expect(await Promise.all(pressed.map((button) => button.getText()))).toEqual(['Żółw']);
  });

  it('should pass the settings to the viewer', async () => {
    const { fixture, loader } = await createPage();
    expect(viewer(fixture)).toContain('rotation 0.5, animated true, light 5');

    for (const toggle of await loader.getAllHarnesses(MatSlideToggleHarness)) {
      await toggle.uncheck();
    }
    const slider = await loader.getHarness(MatSliderHarness);
    await (await slider.getEndThumb()).setValue(8);

    expect(viewer(fixture)).toContain('rotation 0, animated false, light 8');
  });

  it('should let people turn off the glow of a model that has it', async () => {
    const { fixture, loader } = await createPage();
    const glow = MatSlideToggleHarness.with({ label: 'Poświata' });
    expect(await loader.getHarnessOrNull(glow)).toBeNull();

    const bike = await loader.getHarness(MatButtonHarness.with({ text: 'Sci-fi' }));
    await bike.click();
    expect(viewer(fixture)).toContain('glow true');
    await (await loader.getHarness(glow)).uncheck();

    expect(viewer(fixture)).toContain('glow false');
  });

  it('should not move at the start when the system asks for less motion', async () => {
    const { fixture, loader } = await createPage({ reducedMotion: true });
    expect(viewer(fixture)).toContain('rotation 0, animated false');

    const [rotation] = await loader.getAllHarnesses(MatSlideToggleHarness);
    await rotation?.check();

    expect(viewer(fixture)).toContain('rotation 0.5, animated false');
  });
});
