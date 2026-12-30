import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>onmessage is one listener among many</h3>
        <p>
          Every event has a name, even the ones without an <code>event:</code> field: their name is
          <code>message</code>. <code>onmessage</code> is simply the listener for that one name. A
          named event arrives as its own type, with the name as <code>event.type</code>.
        </p>
      </section>

      <section>
        <h3>One stream, many names</h3>
        <p>
          The page opens one connection and listens to each name it cares about. Events with other
          names still travel to the page and the browser still reads them, but your code is not
          called.
        </p>
        <app-code-sample [code]="byNameCode" mark="addEventListener" />
      </section>

      <section>
        <h3>A name nobody listens to is silent</h3>
        <p>
          The event arrives, the browser looks for a listener with that name, finds none, and drops
          it. No error, no warning. If your page misses events it should hear, check the spelling of
          the name first.
        </p>
      </section>

      <section>
        <h3>New names do not break old pages</h3>
        <p>
          A server can add an event name later. Pages written before it keep working: they hear
          nothing of the new events, and their own events still arrive. Adding a name is safe;
          removing or renaming one is not.
        </p>
      </section>

      <section>
        <h3>Say the names in TypeScript</h3>
        <p>
          The data is untyped text, so read it in one place and give it a union type. Then every
          branch below knows which event it holds.
        </p>
        <app-code-sample [code]="unionCode" mark="switch (event.type)" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly byNameCode = `source.addEventListener('order-paid', (event) => {
  // event.data is text: parse and check it before trusting it
  const order: unknown = JSON.parse(event.data).order;
  if (typeof order === 'number') {
    paid.set(order);
  }
});`;

  protected readonly unionCode = `type OrderEvent =
  | { name: 'order-placed'; order: number }
  | { name: 'order-paid'; order: number }
  | { name: 'order-shipped'; order: number };

function read(event: MessageEvent<string>): OrderEvent | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(event.data);
  } catch {
    return null; // the text was not JSON
  }
  if (typeof parsed !== 'object' || parsed === null) return null;
  const { order } = parsed as { order: unknown };
  if (typeof order !== 'number') return null;
  switch (event.type) {
    case 'order-placed':
    case 'order-paid':
    case 'order-shipped':
      return { name: event.type, order };
    default:
      return null; // a name this page does not know
  }
}`;
}
