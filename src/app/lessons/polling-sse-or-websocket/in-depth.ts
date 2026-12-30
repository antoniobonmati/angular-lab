import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="table" tabindex="0">
      <table>
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">Ask every 600 ms</th>
            <th scope="col">Server-Sent Events</th>
            <th scope="col">WebSocket</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Direction</th>
            <td>the page asks, the server answers</td>
            <td>the server to the page, after one request</td>
            <td>both, any time</td>
          </tr>
          <tr>
            <th scope="row">Freshness</th>
            <td>a change shows up to one interval late</td>
            <td>at once</td>
            <td>at once</td>
          </tr>
          <tr>
            <th scope="row">Reconnecting</th>
            <td>the next ask tries again</td>
            <td>the browser reconnects by itself</td>
            <td>you write it yourself</td>
          </tr>
          <tr>
            <th scope="row">Server cost</th>
            <td>an answer even when nothing changed</td>
            <td>one open connection per reader</td>
            <td>one open connection per reader</td>
          </tr>
          <tr>
            <th scope="row">What a proxy sees</th>
            <td>ordinary requests</td>
            <td>one long answer; some proxies hold it back</td>
            <td>one request that upgrades; some proxies do not pass it</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="columns">
      <section>
        <h3>Start from the simplest that is fresh enough</h3>
        <p>
          If a change a few seconds late is fine, ask on a timer: two lines of code, nothing to keep
          alive. Move to Server-Sent Events when the page must know at once but only listens. Move
          to a WebSocket when the page must send while it listens.
        </p>
      </section>

      <section>
        <h3>Count what each way costs</h3>
        <p>
          The demo asked 6 times to catch 3 changes; the listening and talking ways held one
          connection open each. A request that finds nothing new is cheap, but not free: it wakes
          the server and travels the whole way. An open connection holds memory and a slot on the
          server for as long as the reader stays.
        </p>
      </section>

      <section>
        <h3>One source, one token</h3>
        <p>
          Whichever way you pick today, the day may come to pick another. Put the source of the data
          behind one <code>InjectionToken</code>, and the component injects the token without
          caring. This is the same move as the lesson
          <i>Replace one provider at the right level</i>.
        </p>
      </section>

      <section>
        <h3>The ways share one shape</h3>
        <p>
          All three end in a stream of updates the page shows. How a stream becomes a signal is the
          lesson <i>Streams into signals</i>. Who closes a connection, and when, is the lesson
          <i>Close what you open</i>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css', './table.css'],
})
export class InDepth {
  protected readonly tokenCode = `export const LIVE = new InjectionToken<Observable<Update>>('LIVE');`;
}
