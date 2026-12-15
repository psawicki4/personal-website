import { Directive } from '@angular/core';

/** Ignores everything but digits, no matter if it is typed, pasted or dropped. */
@Directive({
  selector: 'input[psaOnlyDigits]',
  host: { '(beforeinput)': 'onBeforeInput($event)' },
})
export class OnlyDigitsDirective {
  protected onBeforeInput(event: InputEvent) {
    if (/\D/.test(event.data ?? '')) {
      event.preventDefault();
    }
  }
}
