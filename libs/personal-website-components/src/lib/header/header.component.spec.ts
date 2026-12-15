import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatDialogHarness } from '@angular/material/dialog/testing';
import { reloadPage } from 'utils';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { provideIcons } from '../icons/icons';
import { HeaderComponent } from './header.component';

vi.mock('utils', async (importOriginal) => ({
  ...(await importOriginal<typeof import('utils')>()),
  reloadPage: vi.fn(),
}));

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let loader: HarnessLoader;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideIcons(),
        provideTranslocoTesting({
          pl: { contact: 'Kontakt', 'open-menu': 'Otwórz menu', CONTACT: { contact: 'Napisz do mnie' } },
        }),
      ],
    });
    fixture = TestBed.createComponent(HeaderComponent);
    loader = TestbedHarnessEnvironment.documentRootLoader(fixture);
  });

  it('should ask to open the menu', async () => {
    const openMenu = vi.fn();
    fixture.componentInstance.open.subscribe(openMenu);

    const button = await loader.getHarness(MatButtonHarness.with({ selector: '[aria-label="Otwórz menu"]' }));
    await button.click();

    expect(openMenu).toHaveBeenCalledOnce();
  });

  it('should show contact details in a dialog', async () => {
    const button = await loader.getHarness(MatButtonHarness.with({ text: 'Kontakt' }));
    await button.click();
    await vi.dynamicImportSettled();

    const dialog = await loader.getHarness(MatDialogHarness);
    expect(await dialog.getTitleText()).toBe('Napisz do mnie');
  });

  it('should load the page again when the dialog is missing', async () => {
    vi.doMock('../contact-dialog/contact-dialog.service', () => {
      throw new Error('This file is gone');
    });

    const button = await loader.getHarness(MatButtonHarness.with({ text: 'Kontakt' }));
    await button.click();

    await vi.waitFor(() => expect(reloadPage).toHaveBeenCalledOnce());
  });
});
