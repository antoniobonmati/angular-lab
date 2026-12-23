import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Ignoring is not cancelling</h3>
        <p>
          A <code>resource</code> never takes an answer to old parameters, even if the work goes on.
          Stopping the work is your part: give <code>abortSignal</code> to whatever does it.
          <code>httpResource</code> does it for you: it unsubscribes, which cancels the request.
        </p>
        <app-code-sample [code]="signalCode" mark="signal: abortSignal" />
      </section>

      <section>
        <h3>The old value goes</h3>
        <p>
          New parameters mean a new thing: while it loads, <code>value()</code> is the default,
          usually <code>undefined</code>. <code>reload()</code> asks for the same thing again, so it
          keeps the old value, with status <code>reloading</code>.
        </p>
      </section>

      <section>
        <h3>Ask before you read</h3>
        <p>
          When the request failed, reading <code>value()</code> throws. Guard it with
          <code>hasValue()</code> and show <code>error()</code> instead.
        </p>
      </section>

      <section>
        <h3>set() wins the race too</h3>
        <p>
          A resource's value can be written. <code>set()</code> cancels the request in progress, so
          an answer on its way cannot overwrite what you just wrote. The status is then
          <code>local</code>.
        </p>
      </section>

      <section>
        <h3>Changes that never leave</h3>
        <p>
          A resource does not ask at the moment a signal changes: it asks a little later, when its
          effect runs. Three changes in one go send one request, for the last one. Parameters that
          are <code>undefined</code> send none: the status is <code>idle</code>.
        </p>
      </section>

      <section>
        <h3>For reading, not for saving</h3>
        <p>
          A resource cancels its request when the parameters change or its component goes. A server
          may already have done the work, and you would never learn the answer. Save with
          <code>HttpClient</code>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly signalCode = `resource({
  params: () => this.id(),
  loader: ({ params, abortSignal }) =>
    fetch(\`/books/\${params}\`, { signal: abortSignal })
      .then((response) => response.json()),
});`;
}
