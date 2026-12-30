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
          A socket has four states: connecting, open, closing, closed. Sending while it is not open
          throws an <code>InvalidStateError</code>. Check <code>socket.readyState === 1</code>, or
          send only from <code>onopen</code> and queue what comes before it.
        </p>
      </section>

      <section>
        <h3>Wait longer each time, with a random part</h3>
        <p>
          If a million pages retry every second after a restart, the server never gets up. Wait one
          second, then two, then four, and add a random part to every wait. Stop growing at a
          ceiling, such as 30 seconds.
        </p>
        <app-code-sample [code]="waitCode" mark="Math.random()" />
      </section>

      <section>
        <h3>Close codes</h3>
        <p>
          A clean close carries a code: 1000 for "done on purpose", 1001 for "going away". When the
          line fails without a handshake, the browser reports 1006. Nothing can send 1006 itself: it
          is what the browser reports, not a code on the wire.
        </p>
      </section>

      <section>
        <h3>Messages have no names</h3>
        <p>
          An event stream gives every event a name; a WebSocket message is only text or bytes. You
          design the envelope: <code>&#123;"type": "price", "value": 4&#125;</code>. New message
          types must not break old pages, so answer unknown types with nothing, and version the
          envelope when it changes.
        </p>
      </section>

      <section>
        <h3>Or let rxjs hold the socket</h3>
        <p>
          <code>webSocket(url)</code> from <code>rxjs/webSocket</code> opens on the first subscriber
          and sends what you give it. It does not reconnect by itself: wrap it in
          <code>retry()</code>. How subscriptions end is the lesson
          <i>When does a subscription end?</i>.
        </p>
        <app-code-sample [code]="wsCode" mark="retry(" />
      </section>

      <section>
        <h3>Who may connect</h3>
        <p>
          The browser adds no headers to the handshake, so a token travels in the address or in the
          first message, or the server reads a cookie. Every page can open a socket to the server,
          so the server must check the <code>Origin</code> header of the handshake and refuse the
          ones it does not know.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly waitCode = `const wait = Math.min(1000 * 2 ** this.tries, 30_000) + Math.random() * 1000;`;

  protected readonly wsCode = `socket()
  .pipe(retry({ delay: (error, count) => timer(Math.min(1000 * 2 ** count, 30_000)) }))
  .subscribe((message) => this.show(message));`;
}
