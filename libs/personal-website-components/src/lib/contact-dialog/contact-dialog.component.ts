import { Component } from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogTitle } from '@angular/material/dialog';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'lib-contact-dialog',
  imports: [
    MatAnchor,
    MatButton,
    MatDialogActions,
    MatDialogClose,
    MatDialogContent,
    MatDialogTitle,
    TranslocoDirective,
  ],
  templateUrl: './contact-dialog.component.html',
})
export class ContactDialogComponent {
  /** In two parts, because bots look for addresses also in public repositories. */
  protected readonly email = ['kontakt', 'psawicki.dev'].join('@');
}
