import { Component, inject } from '@angular/core';
import { Toggle } from './toggle';

@Component({
  selector: 'app-star-button',
  hostDirectives: [Toggle],
  template: `
    <button type="button" aria-label="Favourite" [attr.aria-pressed]="toggle.on()">
      {{ toggle.on() ? '★' : '☆' }}
    </button>
  `,
})
export class StarButton {
  protected readonly toggle = inject(Toggle);
}

@Component({
  selector: 'app-mute-button',
  hostDirectives: [Toggle],
  template: `<button type="button" [attr.aria-pressed]="toggle.on()">Mute</button>`,
})
export class MuteButton {
  protected readonly toggle = inject(Toggle);
}
