import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>I am inside the card.</p>',
  styles: `
    p {
      background-color: var(--mark);
      color: var(--code);
    }
  `,
})
export class Card {}
