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
        <h3>A pure reducer</h3>
        <p>
          The same state and the same event always give the same next state, and nothing is changed
          in place. That makes the reducer easy to test, with no browser and no Angular: plain
          function calls.
        </p>
        <app-code-sample [code]="pureCode" mark="reduce(" />
      </section>

      <section>
        <h3>The signal holds the state, not the events</h3>
        <p>
          Reduce in the listener, as the demo does. Do not put the last event in a signal and reduce
          from there: an effect runs once for two events that arrive together, one is left out, and
          the state falls behind.
          <a routerLink="/learn/async-data/streams-into-signals">Streams into signals</a> shows the
          same trap.
        </p>
      </section>

      <section>
        <h3>A snapshot first, then events</h3>
        <p>
          A page that opens late starts from zero, while the server is far along. Ask for a
          snapshot: the state now, and the id of the last event in it. Then the stream has to
          continue after that id, so that no event is lost or counted twice. A new
          <code>EventSource</code> sends no <code>Last-Event-ID</code>, so your server must take the
          id another way, in the address for example.
        </p>
        <p>
          <code>server.mjs</code> has no snapshot: that is why the solution counts only the orders
          it saw placed. After a drop, it sends what came after the last id the page saw:
          <a routerLink="/learn/server-sent-events/come-back-without-losing-events"
            >Come back without losing events</a
          >
          shows that part.
        </p>
      </section>

      <section>
        <h3>computed for what derives</h3>
        <p>
          Orders on their way are placed minus shipped. That is a
          <code>computed()</code> of the state, never a second copy of it:
        </p>
        <app-code-sample [code]="derivedCode" mark="computed(" />
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly pureCode = `const after = reduce(state, event);
expect(after).toEqual({ placed: 1, paid: 0, shipped: 0 });
expect(state).toEqual(emptyShop);`;

  protected readonly derivedCode = `readonly onTheirWay = computed(
  () => this.state().placed - this.state().shipped,
);`;
}
