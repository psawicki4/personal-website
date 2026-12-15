import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LangCode, LangService } from 'utils';
import { provideTranslocoTesting } from 'utils/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LangSwitchComponent } from './lang-switch.component';

describe('LangSwitchComponent', () => {
  let component: LangSwitchComponent;
  let fixture: ComponentFixture<LangSwitchComponent>;
  let langService: LangService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [LangSwitchComponent],
      providers: [provideTranslocoTesting()],
    });

    fixture = TestBed.createComponent(LangSwitchComponent);
    component = fixture.componentInstance;
    langService = TestBed.inject(LangService);
    fixture.detectChanges();
  });

  it('should change language', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    component.changeLanguage(LangCode.EN);

    expect(setItemSpy).toHaveBeenCalledWith('langCode', 'en');
    expect(langService.lang()).toBe('en');
  });
});
