import { Component, inject, viewChild } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { TranslocoDirective } from '@jsverse/transloco';
import { CardComponent } from 'personal-website-components';
import { ListComponent, ListItemTemplateDirective } from 'personal-website-components/list';
import { Room } from './room';
import { RoomsStore } from './rooms.store';

@Component({
  selector: 'psa-list-page',
  imports: [
    CardComponent,
    ListComponent,
    ListItemTemplateDirective,
    MatButton,
    MatIcon,
    MatIconButton,
    TranslocoDirective,
  ],
  providers: [RoomsStore],
  templateUrl: './list-page.component.html',
  styleUrl: './list-page.component.scss',
})
export class ListPageComponent {
  private readonly list = viewChild.required<ListComponent<Room>>(ListComponent);

  protected readonly store = inject(RoomsStore);

  protected closeDetails() {
    this.store.select(undefined);
    this.focusList();
  }

  protected setBooked(room: Room, booked: boolean) {
    this.store.setBooked(room, booked);
    this.focusList();
  }

  /** The clicked button disappears, so people who use a keyboard would have to start from the top of the page. */
  private focusList() {
    this.list().focus();
  }
}
