import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-light',
  template: `
    <button type="button" (click)="on.set(!on())">Switch</button>
    <p>The light is {{ on() ? 'on' : 'off' }}.</p>
  `,
})
export class Light {
  protected readonly on = signal(false);
}
