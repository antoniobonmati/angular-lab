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
        <h3>Names in the past tense</h3>
        <p>
          <code>order-paid</code>, not <code>payOrder</code>. The name says what happened; what to
          do about it is every listener's own business, and a listener may ignore it. The events of
          this topic are all in the past tense: placed, paid, shipped.
        </p>
      </section>

      <section>
        <h3>The stream lives in a service</h3>
        <p>
          The type of the event says which events exist, and the listener reads
          <code>event.type</code>. The service is provided where the parts are: here, on the
          checkout page. A root service would be one stream for the whole app.
        </p>
        <app-code-sample [code]="typedCode" mark="event.type" />
      </section>

      <section>
        <h3>A Subject keeps nothing</h3>
        <p>
          A part that subscribes after the event hears nothing. That is right for an event: it
          happened, it is over. A part that arrives late and needs the last state cannot keep it in
          its own signal, which was not there to hear it. Keep that signal in a service that was.
          <a routerLink="/learn/async-data/streams-into-signals">Streams into signals</a> shows what
          a signal does keep.
        </p>
      </section>

      <section>
        <h3>One parent, one child: an output</h3>
        <p>
          When one child reports to one parent, an <code>output()</code> is enough: the parent binds
          to it, and no service is needed. A stream in a service is for parts that do not know each
          other.
        </p>
      </section>

      <section>
        <h3>When a bus is a problem</h3>
        <p>
          With many publishers and readers it is hard to follow where an event comes from and what
          happens next. Keep a bus small and let one place publish. When a parent asks one child for
          one thing, do it directly. What you gain from the event is that the sender does not have
          to know who listens; if you do not need that, do not add the service.
        </p>
      </section>

      <section>
        <h3>The same words on the server</h3>
        <p>
          An event says what happened: an order was paid, and whoever is interested may react. A
          command says what to do: send the confirmation email for order 12, to the one receiver
          that owns that work.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly typedCode = `interface OrderEvent {
  readonly type: 'order-placed' | 'order-paid' | 'order-shipped';
  readonly order: number;
}

switch (event.type) {
  case 'order-paid': // ...
}`;
}
