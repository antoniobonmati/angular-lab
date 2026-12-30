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
          The server answers with <code>text/event-stream</code> and writes blocks of lines, each
          ended by an empty line: <code>data:</code>, an optional <code>event:</code> name, an
          optional <code>id:</code>. The practice server, under Now build it, sends these, and one
          <code>retry:</code> line first. The next topic, Server-Sent Events, reads the format line
          by line.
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
          <code>resource()</code>. It does not close the source for you. It aborts
          <code>abortSignal</code> when it is destroyed, so close the source there.
        </p>
        <app-code-sample [code]="streamCode" mark="abortSignal.addEventListener" />
      </section>

      <section>
        <h3>Text only, and no headers</h3>
        <p>
          An event carries text, not bytes. EventSource cannot add request headers, so you cannot
          send a token that way. Use a cookie: it goes to your own origin by itself, and to another
          origin only with <code>withCredentials: true</code>, if that server allows it. A token in
          the address works too, but addresses often end up in logs.
        </p>
      </section>

      <section>
        <h3>It belongs to the browser</h3>
        <p>
          Node, which prerenders pages, has no EventSource by default. The solution below opens it
          in the constructor, which is fine in a new project, because it renders only in the
          browser. A project with prerendering needs <code>afterNextRender</code>, which runs only
          in the browser.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  // The source of last-paid.ts. claims.spec.ts runs that file and checks that this is the same.
  protected readonly streamCode = `@Component({
  selector: 'app-last-paid',
  template: '<p>Last paid order: {{ paid.value() ?? "none yet" }}</p>',
})
export class LastPaid {
  readonly paid = resource({
    stream: ({ abortSignal }) => {
      const source = new EventSource('http://localhost:4300/orders/stream');
      // The resource aborts this signal when the component goes away.
      abortSignal.addEventListener('abort', () => source.close());
      const last = signal<{ value: number | null }>({ value: null });
      source.addEventListener('order-paid', (event) => {
        const { order } = JSON.parse(event.data) as { order: number };
        last.set({ value: order });
      });
      return last;
    },
  });
}`;
}
