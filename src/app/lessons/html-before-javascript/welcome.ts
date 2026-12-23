import { afterNextRender, Component, signal } from '@angular/core';

@Component({
  selector: 'app-welcome',
  template: '<h1>{{ title() }}</h1> <p>{{ screen() }}</p>',
})
export class Welcome {
  protected readonly title = signal('Welcome to the shop');
  protected readonly screen = signal('');

  constructor() {
    // Never runs on the server, where there is no window.
    afterNextRender(() => this.screen.set(`Your window is ${window.innerWidth} pixels wide`));
  }
}
