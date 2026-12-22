import { Component, inject } from '@angular/core';
import { Menu } from './menu';
import { MENU_LINKS } from './menu-links';

@Component({
  selector: 'app-admin-menu',
  imports: [Menu],
  providers: [
    {
      provide: MENU_LINKS,
      useFactory: () => [...inject(MENU_LINKS, { skipSelf: true }), 'Users'],
    },
  ],
  template: '<app-menu />',
})
export class AdminMenu {}
