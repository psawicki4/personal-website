import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

/** Plain links, because `MatNavList` would bring Angular forms to every page. */
@Component({
  selector: 'lib-menu',
  imports: [RouterLink, RouterLinkActive, TranslocoDirective],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss',
})
export class MenuComponent {
  readonly navigate = output();

  protected readonly links = [
    { url: '/', label: 'home', hiddenOnPhone: false },
    { url: '/model-3d', label: 'model-3d', hiddenOnPhone: false },
    { url: '/diagram', label: 'diagram', hiddenOnPhone: true },
    { url: '/form', label: 'form', hiddenOnPhone: false },
    { url: '/grid', label: 'grid', hiddenOnPhone: false },
    { url: '/list', label: 'list', hiddenOnPhone: false },
  ];
}
