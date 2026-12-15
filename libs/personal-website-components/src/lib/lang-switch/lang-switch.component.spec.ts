import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { LangService } from 'utils';
import { provideTranslocoTesting } from 'utils/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LangSwitchComponent } from './lang-switch.component';

describe('LangSwitchComponent', () => {
  let loader: HarnessLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideTranslocoTesting()] });
    loader = TestbedHarnessEnvironment.loader(TestBed.createComponent(LangSwitchComponent));
  });

  afterEach(() => localStorage.clear());

  const getButton = (text: string) => loader.getHarness(MatButtonHarness.with({ text }));
  const isPressed = async (text: string) => (await (await getButton(text)).host()).getAttribute('aria-pressed');

  it('should switch the language and mark the active one', async () => {
    expect(await isPressed('PL')).toBe('true');
    expect(await isPressed('EN')).toBe('false');

    await (await getButton('EN')).click();

    expect(TestBed.inject(LangService).lang()).toBe('en');
    expect(await isPressed('PL')).toBe('false');
    expect(await isPressed('EN')).toBe('true');
  });
});
