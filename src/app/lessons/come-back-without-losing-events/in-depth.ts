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
          When the connection ends, <code>onerror</code> fires and <code>readyState</code> is
          <code>CONNECTING</code>: the browser is already waiting to try again. You write no
          reconnecting code. A source whose server refuses it goes to <code>CLOSED</code> instead
          and gives up, so a page that wants to keep trying after that has to open a new source
          itself.
        </p>
        <app-code-sample [code]="stateCode" mark="readyState" />
      </section>

      <section>
        <h3>How long it waits</h3>
        <p>
          The stream can say so: a <code>retry:</code> field sets the wait in milliseconds. The
          practice server sends <code>retry: 1000</code>. Without one, the browser waits about three
          seconds. While the page waits, reading <code>readyState</code> tells people where things
          stand: <code>CONNECTING</code> or <code>CLOSED</code>.
        </p>
        <app-code-sample [code]="retryCode" mark="retry: 1000" />
      </section>

      <section>
        <h3>Show that you are waiting</h3>
        <p>
          The browser reconnects quietly, so people looking at the page see nothing move. Say so: in
          <code>onerror</code>, show "Reconnecting" while <code>readyState</code> is
          <code>CONNECTING</code>, and take it away in <code>onopen</code>.
        </p>
        <app-code-sample [code]="pageCode" mark="Reconnecting" />
      </section>

      <section>
        <h3>The server keeps what you missed</h3>
        <p>
          On every new connection, the browser sends the last id it saw in a
          <code>Last-Event-ID</code> header. The server decides what that is worth: it must have
          kept its recent events to send what came after the id. The practice server keeps all of
          them, in a list, and slices it.
        </p>
        <app-code-sample [code]="serverCode" mark="history.slice(last)" />
      </section>

      <section>
        <h3>A page that was away too long</h3>
        <p>
          A server that kept every event forever would grow without end. If it keeps only recent
          ones, a page that was away longer than that has a gap no replay can fill. Tell it so, in
          an event of its own, and let the page load the data it is missing.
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
  if (source.readyState === source.CLOSED) return;
  // CONNECTING: the browser is already trying again.
  reconnecting.set('Reconnecting');
};
source.onopen = () => reconnecting.set('');`;

  protected readonly serverCode = `const last = Number(request.headers['last-event-id'] ?? history.length);
for (const event of history.slice(last)) write(response, event);`;
}
