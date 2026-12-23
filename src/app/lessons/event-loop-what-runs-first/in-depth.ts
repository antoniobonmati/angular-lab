import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What makes a microtask</h3>
        <p>
          The callbacks of <code>then</code>, <code>catch</code> and <code>finally</code>,
          <code>queueMicrotask</code>, the code after an <code>await</code>, and a
          <code>MutationObserver</code>. Timers, clicks, network events and messages are tasks.
        </p>
      </section>

      <section>
        <h3>Microtasks can starve the page</h3>
        <p>
          The loop empties the queue, also of what is added while it does. A microtask that always
          queues another one keeps every timer, click and frame waiting, for ever.
        </p>
      </section>

      <section>
        <h3>0 ms is not now</h3>
        <p>
          A delay is the shortest wait, not a promise. The callback takes its turn after the current
          task and all microtasks, and behind the tasks already waiting.
        </p>
      </section>

      <section>
        <h3>Angular renders in a task</h3>
        <p>
          Setting a signal does not change the page. Angular plans a render with
          <code>setTimeout</code> and <code>requestAnimationFrame</code>, and takes whichever comes
          first. So the microtasks you queue after a click still see the old page.
        </p>
        <p>
          One exception: a change made right after a render, before its microtasks are done, is
          rendered in a microtask.
        </p>
      </section>

      <section>
        <h3>Wait for the page, not for time</h3>
        <p>
          To read or measure what Angular has just drawn, use <code>afterNextRender()</code>. A
          <code>setTimeout</code> may run before the render or after it.
        </p>
        <app-code-sample [code]="afterCode" mark="afterNextRender" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly afterCode = `this.open.set(true);
afterNextRender(() => this.box().nativeElement.focus(), {
  injector: this.injector,
});`;
}
