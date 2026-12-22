import { Component, input } from '@angular/core';

/** A CartStore provider in a box of the diagram, and what became of it. */
@Component({
  selector: 'app-provider-slot',
  host: { '[attr.data-instance]': 'instance()' },
  template: `
    @if (instance(); as instance) {
      CartStore #{{ instance }}
    } @else if (ran()) {
      never asked for
    } @else {
      provides CartStore
    }
  `,
  styles: `
    :host {
      display: block;
      padding: 4px 8px;
      border: 2px dashed var(--line);
      border-radius: 9px;
      color: var(--soft);
    }

    /* --c comes from the data-instance attribute, set by the lesson's styles. */
    :host([data-instance]) {
      border: 2px solid var(--c);
      background: var(--c);
      color: var(--paper);
      font-weight: 700;
      animation: pop 0.45s 0.1s var(--ease) both;
    }

    @keyframes pop {
      from {
        transform: scale(0.6);
        opacity: 0;
      }
    }
  `,
})
export class ProviderSlot {
  /** The number of the store this provider created, if it was asked for one. */
  readonly instance = input<number>();
  readonly ran = input.required<boolean>();
}
