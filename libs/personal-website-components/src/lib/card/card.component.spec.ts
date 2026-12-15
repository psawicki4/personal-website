import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { CardComponent } from './card.component';

@Component({
  imports: [CardComponent],
  template: `<lib-card><p>Test content</p></lib-card>`,
})
class TestHostComponent {}

describe('CardComponent', () => {
  it('should show the projected content', async () => {
    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('lib-card p')?.textContent).toBe('Test content');
  });
});
