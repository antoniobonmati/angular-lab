import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>What retry repeats</h3>
        <p>
          <code>retry</code> subscribes again to what <code>next()</code> returned. The later
          interceptors are not called again, but their streams run again. Count inside the stream,
          as <code>defer</code> does, or you count one.
        </p>
      </section>

      <section>
        <h3>The last stop: ErrorHandler</h3>
        <p>
          Errors nobody catches in template listeners, effects and lifecycle hooks go to
          <code>ErrorHandler</code>. <code>provideBrowserGlobalErrorListeners()</code> sends it the
          window's errors and rejected promises too. Replace it to send them to your log.
        </p>
        <app-code-sample [code]="handlerCode" mark="implements ErrorHandler" />
      </section>

      <section>
        <h3>A resource keeps its error</h3>
        <p>
          A failed <code>resource</code> or <code>httpResource</code> does not reach
          <code>ErrorHandler</code>. It sits in <code>error()</code> until your template shows it.
          The interceptor still sees the HTTP failure.
        </p>
      </section>

      <section>
        <h3>Report, then pass it on</h3>
        <p>
          An interceptor that answers <code>of(…)</code> instead of rethrowing turns a failure into
          a success. The caller then saves an empty list, or says “Saved”.
        </p>
      </section>

      <section>
        <h3>No error callback</h3>
        <p>
          Subscribe without one, and RxJS throws the error again a moment later, outside your code.
          Only a global listener sees it, without knowing what you were doing.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly handlerCode = `export class Reporter implements ErrorHandler {
  handleError(error: unknown): void {
    send(error);
  }
}

// In app.config.ts
{ provide: ErrorHandler, useClass: Reporter }`;
}
