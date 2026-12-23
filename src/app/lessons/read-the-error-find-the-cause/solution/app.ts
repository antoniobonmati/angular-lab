import { Component, inject } from '@angular/core';
import { TitleStore } from './shop-name';

@Component({
  selector: 'app-root',
  template: '<h1>{{ shop.title }}</h1>',
})
export class App {
  protected readonly shop = inject(TitleStore);
}
