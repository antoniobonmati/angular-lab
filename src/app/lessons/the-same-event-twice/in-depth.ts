import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample, RouterLink],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>When an event repeats</h3>
        <p>
          A repeat happens when a server is in doubt about what the page received, and sends an
          event again rather than lose it. Not every server does that. <code>server.mjs</code> sends
          only what comes after <code>Last-Event-ID</code>, and a server that replays nothing loses
          the events sent while the line was down.
        </p>
      </section>

      <section>
        <h3>The id travels with the event</h3>
        <p>
          A server can give an event an id, with an <code>id:</code> line. When the same
          <code>EventSource</code> connects again by itself, the browser sends the last id back in
          the <code>Last-Event-ID</code> header. A new <code>EventSource</code>, after a reload for
          example, sends none. Each event carries the last id the stream sent, as
          <code>lastEventId</code>:
        </p>
        <app-code-sample [code]="idCode" mark="lastEventId" />
      </section>

      <section>
        <h3>Make repeats harmless</h3>
        <p>
          An event that sets can arrive twice in a row with no harm: paid twice is still paid. But a
          repeated "paid" that arrives after "shipped" sets the order back to paid. An event that
          adds is harmed by any repeat: it counts twice. So set where you can, and in both cases
          check whether the event is old.
        </p>
      </section>

      <section>
        <h3>Keep the check small</h3>
        <p>
          If every event has an id, and the ids are numbers that only grow, one number is enough:
          the highest id seen. After restarting <code>server.mjs</code>, whose ids start again at 1,
          reload the page. If new events can arrive out of order, this check drops a late one: for
          events that add, keep every counted id instead. For events that set, put a version number
          in the event and ignore the older ones. How the page gets its missed events back is in
          <a routerLink="/learn/server-sent-events/come-back-without-losing-events"
            >Come back without losing events</a
          >.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly idCode = `events.addEventListener('order-paid', (event) => {
  const id = Number(event.lastEventId);
  if (id <= this.lastSeen) return;
  this.lastSeen = id;
  this.counted.update((counted) => counted + 1);
});`;
}
