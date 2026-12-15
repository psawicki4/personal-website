import { TestBed } from '@angular/core/testing';
import { provideTranslocoTesting } from 'utils/testing';
import { describe, expect, it } from 'vitest';
import { ContactDialogComponent } from './contact-dialog.component';

describe('ContactDialogComponent', () => {
  it('should let the visitor write an email and open the profiles', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslocoTesting()] });
    const fixture = TestBed.createComponent(ContactDialogComponent);
    await fixture.whenStable();

    const [email, ...profiles] = (fixture.nativeElement as HTMLElement).querySelectorAll('a');

    expect(email?.textContent).toMatch(/^kontakt@/);
    expect(email?.href).toBe(`mailto:${email?.textContent}`);
    expect(profiles.map((link) => [link.textContent, link.href])).toEqual([
      ['LinkedIn', 'https://www.linkedin.com/in/psawickidev/'],
      ['GitHub', 'https://github.com/psawicki4'],
    ]);
  });
});
