import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: '[libReverseMail]',
  host: {
    '(copy)': 'copyMail($event)',
    '(click)': 'navigate()',
  },
})
export class ReverseMailDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  protected copyMail(e: ClipboardEvent) {
    e.preventDefault();
    const reversedText = this.revertText(this.el.nativeElement.innerText);
    void navigator.clipboard.writeText(reversedText);
  }

  protected navigate() {
    const reversedText = this.revertText(this.el.nativeElement.innerText);
    globalThis.location.href = 'mailto:' + reversedText;
  }

  private revertText(text: string) {
    return text.split('').reverse().join('');
  }
}
