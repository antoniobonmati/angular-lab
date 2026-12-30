import { Component } from '@angular/core';

@Component({
  selector: 'app-in-depth',
  template: `
    <h2>In depth</h2>

    <div class="table" tabindex="0">
      <table>
        <thead>
          <tr>
            <th scope="col"></th>
            <th scope="col">Asking on a timer</th>
            <th scope="col">Server-Sent Events</th>
            <th scope="col">WebSocket</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Direction</th>
            <td>the page asks, the server answers</td>
            <td>the server to the page, after one request</td>
            <td>both, while it is open</td>
          </tr>
          <tr>
            <th scope="row">Freshness</th>
            <td>a change waits for the next ask</td>
            <td>sent as it happens</td>
            <td>sent as it happens</td>
          </tr>
          <tr>
            <th scope="row">Reconnecting</th>
            <td>the next ask tries again, if a failure does not end your loop</td>
            <td>the browser tries again, unless the server answers with an error</td>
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
            <td>one long answer; some old proxies close a quiet one</td>
            <td>a request to upgrade, which the proxy has to support</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="columns">
      <section>
        <h3>Start from the simplest that is fresh enough</h3>
        <p>
          If a change a few seconds late is fine, ask on a timer: there is no line to keep open.
          Move to Server-Sent Events when the page must know at once but only listens. Move to a
          WebSocket when the page also has a lot to send.
        </p>
      </section>

      <section>
        <h3>Count what each way costs</h3>
        <p>
          In the demo, the asking page made more requests than there were changes. A request that
          finds nothing new is small, but not free: the server still has to answer it. An open
          connection holds memory on the server for as long as the reader stays.
        </p>
      </section>

      <section>
        <h3>One source, one token</h3>
        <p>
          You may pick another way later. Put the source of the data behind one
          <code>InjectionToken</code>, and the component does not have to know which way it is. This
          is the same move as the lesson <i>Replace one provider at the right level</i>.
        </p>
      </section>

      <section>
        <h3>The ways share one shape</h3>
        <p>
          All three end in a stream of updates that the page shows. How a stream becomes a signal is
          the lesson <i>Streams into signals</i>. Who closes a connection, and when, is the lesson
          <i>Close what you open</i>.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css', './table.css'],
})
export class InDepth {}
