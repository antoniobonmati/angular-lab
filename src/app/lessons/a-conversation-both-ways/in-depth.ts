import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Look before you send</h3>
        <p>
          A socket is connecting, open, closing or closed. <code>send()</code> throws an
          <code>InvalidStateError</code> while it is connecting. While it is closing or closed, it
          throws nothing and the message is lost. Check that
          <code>socket.readyState === WebSocket.OPEN</code> before you send.
        </p>
      </section>

      <section>
        <h3>Wait longer each time, with a random part</h3>
        <p>
          After a restart, every page has lost its line at the same moment. Wait about one second,
          then two, then four, and add a random part, so that they do not all come back together.
          Stop growing at a limit, such as 30 seconds, and start again after a good connection.
        </p>
        <app-code-sample [code]="waitCode" mark="Math.random()" />
      </section>

      <section>
        <h3>Close codes</h3>
        <p>
          A close can carry a code: 1000 for a normal end, 1001 when a server shuts down or a page
          is left. Your page may pass only 1000, or a number from 3000 to 4999, to
          <code>close()</code>. The browser reports 1005 when a close came without a code, and 1006
          when the line was lost without a close. Neither of the two is ever sent.
        </p>
      </section>

      <section>
        <h3>Messages have no names</h3>
        <p>
          An event stream can name each event. A WebSocket message is only text or bytes, so you
          design what is inside: <code>&#123;"type": "price", "value": 4&#125;</code>. Ignore the
          types a page does not know, so a new type does not break an old page.
        </p>
      </section>

      <section>
        <h3>Or let rxjs hold the socket</h3>
        <p>
          <code>webSocket(url)</code> from <code>rxjs/webSocket</code> connects when you subscribe,
          and sends and reads JSON. It does not connect again by itself: a lost line is an error,
          and a normal close completes the stream. This sample tries again after both.
        </p>
        <app-code-sample [code]="rxCode" mark="retry(" />
      </section>

      <section>
        <h3>Who may connect</h3>
        <p>
          The browser sends <code>Origin</code> with the first request, and cookies when their rules
          allow it, but your page cannot add headers of its own. So a token travels in the address
          or in the first message, or the server reads a cookie. A page of any site can try to
          connect, so the server must check <code>Origin</code> and refuse the ones it does not
          know.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly waitCode = `// tries is 1 for the first try, 2 for the second
const wait = Math.min(1000 * 2 ** (tries - 1), 30_000) + Math.random() * 1000;`;

  // The source of rx-socket.ts. build-it.spec.ts runs that file and checks that this is the same.
  protected readonly rxCode = `export function prices(): Observable<unknown> {
  const socket = webSocket('ws://localhost:4301'); // sends and reads JSON
  // A normal close completes the stream: make that an error too, so one rule handles both.
  const closed = throwError(() => new Error('closed'));
  return concat(socket, closed).pipe(
    retry({
      // 1, 2, 4 ... seconds, at most 30, plus up to one more.
      delay: (_error, tries) =>
        timer(Math.min(1000 * 2 ** (tries - 1), 30_000) + Math.random() * 1000),
      resetOnSuccess: true, // a message that arrives starts the count again
    }),
  );
}`;
}
