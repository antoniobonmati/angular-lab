import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>One ask at a time</h3>
        <p>
          If an answer takes longer than the interval, the next timer fires while the last request
          is still out. The requests pile up, and an old answer can land after a new one. Wait after
          the answer, or use <code>exhaustMap</code>, which ignores a tick while one is in flight.
          Cancelling a stale request instead is what the lesson
          <i>Which response wins the race?</i> is about.
        </p>
      </section>

      <section>
        <h3>A hidden tab</h3>
        <p>
          <code>document.visibilityState</code> reads <code>visible</code> or <code>hidden</code>,
          and the <code>visibilitychange</code> event fires when it flips. While nobody sees the
          tab, the page can stop asking and start again when it comes back. The server keeps
          changing; the tab just stops watching.
        </p>
      </section>

      <section>
        <h3>After a failure, wait longer</h3>
        <p>
          A server that fails or answers slowly needs a break. Grow the wait after every failure and
          set it back after a good answer. Retrying is for reads only; a person can press Save
          again.
        </p>
        <app-code-sample [code]="backoffCode" mark="wait * 2" />
      </section>

      <section>
        <h3>Stop asking when the page goes</h3>
        <p>
          The loop above runs while the component lives. Clear the timer and stop the loop in
          <code>DestroyRef</code>, or the asks go on after the visitor left. How a stream stops is
          the lesson <i>When does a subscription end?</i>.
        </p>
      </section>

      <section>
        <h3>Ask again with reload()</h3>
        <p>
          A resource asks again when its request changes. To ask again for the same request,
          <code>httpResource.reload()</code> does it. It answers <code>true</code> when it asked,
          and the value stays on screen while it waits.
        </p>
        <app-code-sample [code]="reloadCode" mark="reload()" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly backoffCode = `this.wait = Math.min(this.wait * 2, 30_000);`;

  protected readonly reloadCode = `readonly books = httpResource<Book[]>(() => '/api/books');

refresh(): void {
  this.books.reload(); // the same request, asked again
}`;
}
