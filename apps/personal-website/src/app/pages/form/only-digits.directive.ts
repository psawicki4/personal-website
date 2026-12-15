import { Directive } from '@angular/core';

@Directive({
  selector: '[psaOnlyDigits]',
  host: {
    '(keypress)': 'onKeyPress($event)',
    '(paste)': 'onPaste($event)',
  },
})
export class OnlyDigitsDirective {
  onKeyPress(event: KeyboardEvent) {
    const newKey = event.key;

    if (Number.isNaN(Number.parseInt(newKey))) {
      event.preventDefault();
    }
  }

  onPaste(event: ClipboardEvent) {
    const clipboardData = event.clipboardData;
    if (clipboardData) {
      const pastedText = clipboardData.getData('text');
      const pattern = /^\d+$/g;
      if (!pattern.test(pastedText)) {
        event.preventDefault();
      }
    }
  }
}
