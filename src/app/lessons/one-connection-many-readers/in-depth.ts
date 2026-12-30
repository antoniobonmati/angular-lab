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
        <h3>share(): one stream, many readers</h3>
        <p>
          Wrap the <code>EventSource</code> in an Observable that closes it when no one listens, and
          add <code>share()</code>. The first reader opens the connection, the others use it, and it
          closes when the last one leaves. A reader that arrives late hears only the events after it
          joined, which is right for events.
        </p>
        <app-code-sample [code]="shareCode" mark="share()" />
      </section>

      <section>
        <h3>shareReplay for a late reader</h3>
        <p>
          <code>shareReplay(&#123; bufferSize: 1, refCount: true &#125;)</code> also keeps the last
          event, and gives it to a late reader at once. Keep <code>refCount: true</code>. With it,
          the connection closes when the last reader leaves, as with <code>share()</code>, and the
          kept event is dropped. Without it, the connection stays open.
        </p>
        <app-code-sample [code]="replayCode" mark="refCount: true" />
      </section>

      <section>
        <h3>A service is often enough</h3>
        <p>
          The feed in this lesson holds signals, and the readers read them. No operator is needed.
          The service closes the connection when its page goes.
          <a routerLink="/learn/server-sent-events/close-what-you-open">Close what you open</a>
          shows what stays open when nothing does that.
        </p>
      </section>

      <section>
        <h3>A second tab is another connection</h3>
        <p>
          Every tab runs its own page and opens its own <code>EventSource</code>. Sharing between
          tabs is a different problem: <code>BroadcastChannel</code> passes messages between the
          pages of one origin (the same scheme, host and port). To turn a stream into signals for a
          template,
          <a routerLink="/learn/async-data/streams-into-signals">Streams into signals</a> has the
          details.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly shareCode = `private readonly connection =
  new Observable<MessageEvent<string>>((subscriber) => {
    const source = new EventSource('http://localhost:4300/orders/stream');
    source.addEventListener('order-paid', (event) => subscriber.next(event));
    return () => source.close();
  });

readonly paid = this.connection.pipe(share());`;

  protected readonly replayCode = `// Instead of share(), on the same stream:
readonly paid = this.connection.pipe(
  shareReplay({ bufferSize: 1, refCount: true }),
);`;
}
