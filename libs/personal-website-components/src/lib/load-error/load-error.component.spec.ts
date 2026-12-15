import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it } from 'vitest';
import { LoadErrorComponent } from './load-error.component';

@Component({
  imports: [LoadErrorComponent],
  template: `<lib-load-error (retry)="attempts.set(attempts() + 1)">Nie działa</lib-load-error>`,
})
class TestHostComponent {
  readonly attempts = signal(0);
}

describe('LoadErrorComponent', () => {
  it('should tell what is wrong and let people try again', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslocoTesting({ pl: { 'try-again': 'Ponów' } })] });
    const fixture = TestBed.createComponent(TestHostComponent);
    const button = await TestbedHarnessEnvironment.loader(fixture).getHarness(MatButtonHarness.with({ text: 'Ponów' }));

    await button.click();

    expect((fixture.nativeElement as HTMLElement).querySelector('[role=alert] p')?.textContent).toBe('Nie działa');
    expect(fixture.componentInstance.attempts()).toBe(1);
  });
});
