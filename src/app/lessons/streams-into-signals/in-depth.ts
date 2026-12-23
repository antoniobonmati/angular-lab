import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>One subscription, at once</h3>
        <p>
          <code>toSignal()</code> subscribes when you call it, even if nothing ever reads the
          signal, and only once. Every <code>| async</code> in a template is its own subscription:
          with an HTTP call, its own request.
        </p>
      </section>

      <section>
        <h3>It ends with your component</h3>
        <p>
          It needs an injection context, and unsubscribes when that is destroyed. Call it in a
          field, not in a method that runs again and again, and never inside
          <code>computed</code>: it throws there.
        </p>
      </section>

      <section>
        <h3>Before the first value</h3>
        <p>
          The signal reads <code>undefined</code>, or your <code>initialValue</code>. For a stream
          that answers at once, such as a <code>BehaviorSubject</code>,
          <code>requireSync</code> takes <code>undefined</code> out of the type, and throws if no
          value comes.
        </p>
        <app-code-sample [code]="syncCode" mark="requireSync: true" />
      </section>

      <section>
        <h3>An error stays</h3>
        <p>
          When the stream fails, reading the signal throws that error, every time. Handle it in the
          stream, with <code>catchError</code>, before <code>toSignal()</code>.
        </p>
      </section>

      <section>
        <h3>Equal values are dropped</h3>
        <p>
          A stream that sends 3 twice changes the signal once. A click stream as a signal would lose
          clicks: keep events as events.
        </p>
      </section>

      <section>
        <h3>For requests, ask a resource</h3>
        <p>
          <code>toObservable</code>, <code>switchMap</code> and <code>toSignal</code> in a row is
          what <code>httpResource</code> or <code>rxResource</code> do in one, with loading and
          error states.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly syncCode = `readonly user = toSignal(this.users.current$, {
  requireSync: true,
});`;
}
