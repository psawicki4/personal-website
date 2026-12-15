import { Component, ElementRef, viewChild } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { MenuComponent } from 'personal-website-components';

/** The menu on screens that are too narrow to keep it next to the page. */
@Component({
  selector: 'psa-menu-drawer',
  imports: [MenuComponent, TranslocoDirective],
  templateUrl: './menu-drawer.component.html',
  styleUrl: './menu-drawer.component.scss',
})
export class MenuDrawerComponent {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  open() {
    this.dialog().nativeElement.showModal();
  }
}
