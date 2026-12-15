import { UpperCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { TranslocoDirective } from '@jsverse/transloco';
import { LANG_CODES, LangService } from 'utils';

@Component({
  selector: 'lib-lang-switch',
  imports: [MatButton, TranslocoDirective, UpperCasePipe],
  templateUrl: './lang-switch.component.html',
  styleUrl: './lang-switch.component.scss',
})
export class LangSwitchComponent {
  protected readonly langService = inject(LangService);
  protected readonly langCodes = LANG_CODES;
}
