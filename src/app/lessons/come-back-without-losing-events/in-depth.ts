import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>The browser connects again by itself</h3>
        <p>
          When the connection ends or drops, <code>onerror</code> fires and
          <code>readyState</code> is <code>CONNECTING</code>: the browser waits, then tries again.
          You write no reconnecting code, and a server that is down is tried again too. But if the
          server answers with an error status, or with another content type than
          <code>text/event-stream</code>, the source goes to <code>CLOSED</code> and gives up. To
          keep trying after that, make a new source.
        </p>
        <app-code-sample [code]="stateCode" mark="readyState" />
      </section>

      <section>
        <h3>How long it waits</h3>
        <p>
          The stream can say so: a <code>retry:</code> field sets the wait in milliseconds. The
          practice server sends <code>retry: 1000</code>. Without one, the browser chooses: Chromium
          waits about three seconds, and other browsers may differ.
        </p>
        <app-code-sample [code]="retryCode" mark="retry: 1000" />
      </section>

      <section>
        <h3>Show the state of the line</h3>
        <p>
          The page shows nothing by itself while the browser reconnects. Say so: in
          <code>onerror</code>, show "Reconnecting" while <code>readyState</code>&ngsp;is
          <code>CONNECTING</code>, and "Disconnected" when it is <code>CLOSED</code>. Take the label
          away in <code>onopen</code>.
        </p>
        <app-code-sample [code]="pageCode" mark="Disconnected" />
      </section>

      <section>
        <h3>The server has to keep events</h3>
        <p>
          When the same <code>EventSource</code> connects again after it has seen an id, the browser
          sends that id in a <code>Last-Event-ID</code> header. The first request has none, and a
          new <code>EventSource</code> starts with none again, for example after a reload. To send
          what came after the id, the server must have kept its recent events. The practice server
          keeps all of them in a list, and sends nothing old when there is no header.
        </p>
        <app-code-sample [code]="serverCode" mark="history.slice(last)" />
      </section>

      <section>
        <h3>A page that was away too long</h3>
        <p>
          A server that kept every event would use more and more memory. If it keeps only recent
          ones, a page that was away for longer has a gap that no replay can fill. The server can
          say so in an event of its own, and the page then loads a fresh copy of the data.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly stateCode = `source.onerror = () => {
  // CONNECTING: the browser will try again. CLOSED: it has given up.
};`;

  protected readonly retryCode = `retry: 1000`;

  protected readonly pageCode = `source.onerror = () => {
  // CONNECTING: it is trying again. CLOSED: it gave up.
  const gaveUp = source.readyState === source.CLOSED;
  status.set(gaveUp ? 'Disconnected' : 'Reconnecting');
};
source.onopen = () => status.set('');`;

  protected readonly serverCode = `const last = Number(request.headers['last-event-id'] ?? history.length);
for (const event of history.slice(last)) write(response, event);`;
}
