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
          Destroying a component does not close an <code>EventSource</code> that you made with
          <code>new</code>. It stays open after the component is gone. Closing it is your job, in
          <code>DestroyRef</code>.
        </p>
        <app-code-sample [code]="destroyCode" mark="onDestroy(() => source.close())" />
      </section>

      <section>
        <h3>Six connections to one server</h3>
        <p>
          Over HTTP/1.1, Chromium keeps at most six connections to one server address at a time. Six
          open <code>EventSource</code> connections use them all: the next one waits, and so does
          any other request to that address. Over HTTP/2 one connection carries many requests at
          once, and the server sets how many.
        </p>
      </section>

      <section>
        <h3>What close() does</h3>
        <p>
          <code>close()</code> sets <code>readyState</code>&ngsp;to <code>CLOSED</code> for good. It
          fires no event, nothing arrives after it, and that source never connects again. If you
          need to stop and come back later, close the source and make a new one. The new one sends
          no <code>Last-Event-ID</code>, so the events in between are lost unless you load a fresh
          copy of the data.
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
          If your page should stop listening while its tab is hidden, close the source then, and
          make a new one when the tab is seen again. Load a fresh copy of the data at that moment.
          How a page learns that its tab is hidden, with
          <code>document.visibilityState</code>&ngsp;and the <code>visibilitychange</code> event, is
          in <em>Ask again every few seconds</em>.
        </p>
      </section>

      <section>
        <h3>If you wrap it in a stream</h3>
        <p>
          An <code>Observable</code> can close the source in its teardown. With
          <code>takeUntilDestroyed()</code>, the subscription ends when the component goes, and the
          teardown runs. How unsubscribing works: <em>When does a subscription end?</em>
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
