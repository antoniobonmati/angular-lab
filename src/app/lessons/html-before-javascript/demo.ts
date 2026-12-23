// Four lines of one template. In the browser all four end up with their text on screen.
import { afterNextRender, Component, signal } from '@angular/core';

/** The text each line ends up showing, by the value of its data-part attribute. */
export const PARTS = [
  { id: 'signal', text: 'Tea is ready' },
  { id: 'after-render', text: 'Added by the browser' },
  { id: 'defer', text: 'Text of the plain block' },
  { id: 'hydrate', text: 'Text of the hydrate block' },
] as const;

@Component({
  selector: 'app-four-lines',
  template: `
    <ol>
      <li>
        <b>A signal in a binding</b>
        <span data-part="signal">{{ drink() }}</span>
      </li>
      <li>
        <b>Set in afterNextRender</b>
        <span data-part="after-render">{{ later() }}</span>
      </li>
      <li>
        <b>&#64;defer (on idle)</b>
        <span data-part="defer">
          @defer (on idle) {
            Text of the plain block
          } @placeholder {
            <i>…</i>
          }
        </span>
      </li>
      <li>
        <b>&#64;defer (on idle; hydrate on idle)</b>
        <span data-part="hydrate">
          @defer (on idle; hydrate on idle) {
            Text of the hydrate block
          } @placeholder {
            <i>…</i>
          }
        </span>
      </li>
    </ol>
  `,
  styles: `
    ol {
      display: grid;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style-position: inside;
    }

    li {
      padding: 10px 12px;
      border: 2px solid var(--line);
      border-radius: 12px;
    }

    span {
      display: block;
    }
  `,
})
export class FourLines {
  protected readonly drink = signal('Tea is ready');
  protected readonly later = signal('Nothing yet');

  constructor() {
    afterNextRender(() => this.later.set('Added by the browser'));
  }
}
