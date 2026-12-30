import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>A small, plain format</h3>
        <p>
          The server answers <code>text/event-stream</code> and writes small blocks of lines, each
          ended by an empty line: <code>data:</code>, an optional <code>event:</code> name, an
          optional <code>id:</code>. The practice server above sends exactly that. The next topic,
          Server-Sent Events, reads the format line by line.
        </p>
      </section>

      <section>
        <h3>One way only</h3>
        <p>
          After the connection is open, the page cannot send anything on it: EventSource has no
          send. If the page must say something, it makes an ordinary request.
        </p>
      </section>

      <section>
        <h3>Give it to resource(&#123;stream&#125;)</h3>
        <p>
          A resource can take a stream instead of one answer: its value follows the events as they
          arrive. In Angular 22, <code>stream</code> is part of the stable public API of
          <code>resource()</code>. It does not close the source for you; close it when the page
          closes.
        </p>
        <app-code-sample [code]="streamCode" mark="stream:" />
      </section>

      <section>
        <h3>Text only, and no headers</h3>
        <p>
          An event carries text, not bytes. And the page cannot add request headers to the one
          request it makes. To sign in, rely on cookies, which EventSource sends when
          <code>withCredentials</code> is set for another origin, or put a token in the address.
        </p>
      </section>

      <section>
        <h3>It belongs to the browser</h3>
        <p>
          During prerendering the component also renders on the server, where there is no browser
          and no EventSource. Open it when the page runs in the browser, never in a field that runs
          at build time.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly streamCode = `readonly orders = resource({
  stream: () => {
    const source = new EventSource('/api/orders');
    return toSignal(
      fromEvent<MessageEvent>(source, 'order-paid').pipe(
        map((event) => ({ value: JSON.parse(event.data) })),
      ),
      { initialValue: { value: null } },
    );
  },
});`;
}
