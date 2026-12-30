import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Nothing closes it for you</h3>
        <p>
          Angular destroys the component and stops the subscriptions it made itself, but an
          <code>EventSource</code> you made with <code>new</code> is not one of them. It stays open
          after the component is gone. Closing it is your job, in <code>DestroyRef</code>.
        </p>
        <app-code-sample [code]="destroyCode" mark="onDestroy(() => source.close())" />
      </section>

      <section>
        <h3>Six connections to one host</h3>
        <p>
          Over HTTP/1.1, the browser keeps at most six connections to one host at a time. Six
          <code>EventSource</code> connections use them all: the seventh waits until one closes.
          Over HTTP/2, one connection carries many streams, so the limit does not bite. If you use
          HTTP/1.1, one leaking page can hold connections that the rest of the app needs.
        </p>
      </section>

      <section>
        <h3>What close() does</h3>
        <p>
          <code>close()</code> puts the source in <code>readyState</code> <code>CLOSED</code> for
          good. It fires no event, nothing arrives after it, and the browser never connects again.
          If you need to stop and come back later, close the source and make a new one.
        </p>
      </section>

      <section>
        <h3>When the page itself goes away</h3>
        <p>
          When the visitor leaves the site, the browser closes the connections with the page. The
          leak above is about moving inside a single-page app: the page stays, the component does
          not, and the browser does not know that anything ended.
        </p>
      </section>

      <section>
        <h3>While the page is hidden</h3>
        <p>
          If your page stops its work while it is hidden, close the source when it hides and open a
          new one when it is seen. What a hidden page does with timers is its own question:
          <em>Ask again every few seconds</em> covers it.
        </p>
      </section>

      <section>
        <h3>If you wrap it in a stream</h3>
        <p>
          An <code>Observable</code> can close the source in its teardown, and then
          <code>takeUntilDestroyed()</code> unsubscribes for you when the component goes. How
          unsubscribing works: <em>When does a subscription end?</em>
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly destroyCode = `constructor() {
  const source = new EventSource('/orders/stream');
  inject(DestroyRef).onDestroy(() => source.close());
}`;
}
