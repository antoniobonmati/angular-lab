import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Ask how long it should live</h3>
        <p>
          While one thing is on screen: its component. While a page or a group of components is: a
          service they share, provided there. Until the page reloads: a root service.
        </p>
      </section>

      <section>
        <h3>Longer than that is not memory</h3>
        <p>
          A reload empties every signal. State that a link should carry goes in the URL. State for
          this browser goes in its storage. State for this person on any device goes to the server.
        </p>
      </section>

      <section>
        <h3>Hidden is not gone</h3>
        <p>
          <code>&#64;if</code> and <code>&#64;switch</code> destroy what they remove. A component
          hidden with <code>[hidden]</code> or CSS is still alive, with all its state, and still
          works.
        </p>
      </section>

      <section>
        <h3>A list decides with track</h3>
        <p>
          The state inside a row lives as long as <code>&#64;for</code> keeps that row. Tracked by
          the object itself, a list that comes again from the server is all new rows. Tracked by an
          id, the rows stay.
        </p>
        <app-code-sample [code]="trackCode" />
      </section>

      <section>
        <h3>A route’s service stays</h3>
        <p>
          A service a route provides is not destroyed when you leave the route, so it is still there
          when you come back. That is more lifetime than a component’s providers give.
        </p>
      </section>

      <section>
        <h3>Do not store answers</h3>
        <p>
          Keep the smallest state that everything else follows from, and compute the rest. A stored
          total is a second copy with its own owner and its own lifetime.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly trackCode = `@for (order of orders(); track order.id) {
  <app-order-row [order]="order" />
}`;
}
