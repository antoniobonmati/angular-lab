import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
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
          Reduce in the listener, as the demo does. A signal of the last event would not do: two
          events that arrive together leave one out, and the state falls behind.
          <a routerLink="/learn/async-data/streams-into-signals">Streams into signals</a> shows the
          same trap with <code>toSignal()</code>.
        </p>
      </section>

      <section>
        <h3>A snapshot first, then events</h3>
        <p>
          A page that opens late starts from nothing, while the server is already on order 90. Read
          the current state once, then apply the events that arrive. The practice server replays
          what you missed after a drop:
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
