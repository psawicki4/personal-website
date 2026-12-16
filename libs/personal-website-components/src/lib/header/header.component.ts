import { Component, injectAsync } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatToolbar } from '@angular/material/toolbar';
import { TranslocoDirective } from '@jsverse/transloco';
import { reloadPage } from 'utils';
import { LangSwitchComponent } from '../lang-switch/lang-switch.component';
import { MenuDrawerComponent } from '../menu-drawer/menu-drawer.component';

@Component({
  selector: 'lib-header',
  imports: [
    LangSwitchComponent,
    MatButton,
    MatIcon,
    MatIconButton,
    MatToolbar,
    MenuDrawerComponent,
    TranslocoDirective,
  ],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  private readonly contactDialog = injectAsync(() =>
    import('../contact-dialog/contact-dialog.service').then((file) => file.ContactDialogService)
  );

  protected async openContactDialog() {
    const contactDialog = await this.contactDialog().catch(() => undefined);
    if (contactDialog) {
      contactDialog.open();
    } else {
      // `injectAsync` remembers the failure, so the button would never work again
      reloadPage();
    }
  }
}
