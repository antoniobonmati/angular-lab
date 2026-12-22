import { Component, inject } from '@angular/core';
import { MENU_LINKS } from './menu-links';

@Component({
  selector: 'app-menu',
  template: `
    <ul>
      @for (link of links; track link) {
        <li>{{ link }}</li>
      }
    </ul>
  `,
})
export class Menu {
  protected readonly links = inject(MENU_LINKS);
}
