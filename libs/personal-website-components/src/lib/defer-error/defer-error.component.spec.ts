import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { reloadPage } from 'utils';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it, vi } from 'vitest';
import { DeferErrorComponent } from './defer-error.component';

vi.mock('utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('utils')>()),
  reloadPage: vi.fn(),
}));

describe('DeferErrorComponent', () => {
  it('should tell what is wrong and load the page again', async () => {
    TestBed.configureTestingModule({
      providers: [provideTranslocoTesting({ pl: { 'load-error': 'Brakuje części strony', 'try-again': 'Ponów' } })],
    });
    const fixture = TestBed.createComponent(DeferErrorComponent);
    const button = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatButtonHarness.with({ text: 'Ponów' }));
    const message = (fixture.nativeElement as HTMLElement).querySelector('[role=alert] p');
    expect(message?.textContent).toBe('Brakuje części strony');

    await button.click();

    expect(reloadPage).toHaveBeenCalledOnce();
  });
});
