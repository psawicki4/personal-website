import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { OnlyDigitsDirective } from './only-digits.directive';

@Component({
  imports: [OnlyDigitsDirective],
  template: `<input psaOnlyDigits aria-label="Age" />`,
})
class TestHostComponent {}

describe('OnlyDigitsDirective', () => {
  it.each([
    { data: '7', allowed: true },
    { data: '42', allowed: true },
    { data: 'e', allowed: false },
    { data: '-5', allowed: false },
    { data: '1.5', allowed: false },
    // Nothing is inserted when text is being deleted
    { data: null, allowed: true },
  ])('should say $allowed to $data', ({ data, allowed }) => {
    const input = (TestBed.createComponent(TestHostComponent).nativeElement as HTMLElement).querySelector('input');

    const isAllowed = input?.dispatchEvent(new InputEvent('beforeinput', { data, cancelable: true }));

    expect(isAllowed).toBe(allowed);
  });
});
