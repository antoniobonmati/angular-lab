import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A task is never interrupted</h3>
        <p>
          JavaScript does not stop a function halfway to run another. That is why your code needs no
          locks, and why a slow loop, a huge <code>JSON.parse</code> or a heavy filter is felt by
          the visitor.
        </p>
      </section>

      <section>
        <h3>A promise is not a pause</h3>
        <p>
          <code>await Promise.resolve()</code> only queues a microtask, and the loop empties those
          before anything else. To let a click or a frame in, end the task: <code>setTimeout</code>,
          or <code>scheduler.yield()</code> where the browser has it.
        </p>
      </section>

      <section>
        <h3>Angular waits too</h3>
        <p>
          Angular renders in a task of its own, and a render is one synchronous pass. A signal set
          just before heavy work is not on screen during it. Yield once after setting it, so the
          spinner can appear.
        </p>
        <app-code-sample [code]="yieldCode" mark="await new Promise" />
      </section>

      <section>
        <h3>Move it off the page</h3>
        <p>
          A Web Worker runs on another thread: nothing you do there blocks the page. You talk to it
          with messages. <code>ng generate web-worker</code> sets one up.
        </p>
      </section>

      <section>
        <h3>Where the time goes</h3>
        <p>
          The browser's performance panel marks every task longer than 50 ms. Measure there before
          you split anything.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly yieldCode = `this.busy.set(true);
await new Promise((resolve) => setTimeout(resolve));
this.total.set(sum(this.rows()));
this.busy.set(false);`;
}
