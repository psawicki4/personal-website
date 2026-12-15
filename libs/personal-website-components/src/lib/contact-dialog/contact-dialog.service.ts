import { inject, Service } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ContactDialogComponent } from './contact-dialog.component';

/** It brings along all the code of dialogs, so get it with `injectAsync`, when somebody wants to see the dialog. */
@Service()
export class ContactDialogService {
  private readonly dialog = inject(MatDialog);

  open() {
    this.dialog.open(ContactDialogComponent, { autoFocus: false });
  }
}
