import { UpperCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { LANG_CODES, LangCode, LangService } from 'utils';

@Component({
  selector: 'lib-lang-switch',
  imports: [MatButton, UpperCasePipe],
  templateUrl: './lang-switch.component.html',
  styleUrl: './lang-switch.component.scss',
})
export class LangSwitchComponent {
  private readonly langService = inject(LangService);

  protected readonly langCodes = LANG_CODES;

  protected changeLanguage(lang: LangCode) {
    this.langService.setLanguage(lang);
  }
}
