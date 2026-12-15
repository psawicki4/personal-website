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

  it('should change the language and remember the choice', async () => {
    const button = await loader.getHarness(MatButtonHarness.with({ text: 'EN' }));
    await button.click();

    expect(TestBed.inject(LangService).lang()).toBe('en');
    expect(localStorage.getItem('langCode')).toBe('en');
  });
});
