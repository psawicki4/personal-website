import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it } from 'vitest';
import { HomeComponent } from './home.component';

describe('HomeComponent', () => {
  it('should tell that the 3D model is missing, instead of leaving an empty place', async () => {
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideTranslocoTesting({ pl: { 'load-error': 'Brakuje części strony', 'try-again': 'Ponów' } })],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    await fixture.whenStable();

    const [model] = await fixture.getDeferBlocks();
    await model?.render(DeferBlockState.Error);

    const message = (fixture.nativeElement as HTMLElement).querySelector('[role=alert]');
    expect(message?.textContent).toContain('Brakuje części strony');
    expect(message?.querySelector('button')?.textContent).toContain('Ponów');
  });
});
