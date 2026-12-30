import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>Again, not never</h3>
        <p>
          A server that cannot be sure what the page received sends the event again. Losing a paid
          order is worse than counting one twice: the sender repeats, and the page copes. Delivery
          is at least once, never exactly once.
        </p>
      </section>

      <section>
        <h3>The id travels with the event</h3>
        <p>
          The stream gives every event an id, and the browser sends the last one it saw back on the
          next connection, in the <code>Last-Event-ID</code> header. Each event also carries it, as
          <code>lastEventId</code>:
        </p>
        <app-code-sample [code]="idCode" mark="lastEventId" />
      </section>

      <section>
        <h3>Make repeats harmless</h3>
        <p>
          An event that sets can arrive twice with no harm: <code>status = 'paid'</code> twice is
          still paid. An event that adds cannot: counting one more twice is wrong. Design the event
          to set where you can, and ignore ids you have already seen where you cannot.
        </p>
      </section>

      <section>
        <h3>Keep the check small</h3>
        <p>
          Events on one connection arrive in order, so the last seen id is enough. When events can
          arrive out of order, put a version number in the event and ignore the older ones. How the
          page gets its missed events back in the first place is in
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
  if (event.lastEventId === this.lastSeen) return;
  this.lastSeen = event.lastEventId;
  this.counted.update((counted) => counted + 1);
});`;
}
