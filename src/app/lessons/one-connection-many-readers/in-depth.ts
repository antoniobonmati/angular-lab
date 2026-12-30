import { Component } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';

@Component({
  selector: 'app-in-depth',
  imports: [CodeSample],
  template: `
    <h2>In depth</h2>

    <div class="columns">
      <section>
        <h3>share(): one stream, many readers</h3>
        <p>
          A stream in a service with <code>share()</code> reaches every reader through one
          connection. A reader that arrives late hears only the events after it joined, which is
          right for events.
        </p>
        <app-code-sample [code]="shareCode" mark="share()" />
      </section>

      <section>
        <h3>shareReplay for a late reader</h3>
        <p>
          <code>shareReplay(&#123; bufferSize: 1, refCount: true &#125;)</code> keeps the last
          value: a late reader gets it instead of nothing. With <code>refCount</code>, the
          connection closes when the last reader leaves, and the next reader opens it again.
        </p>
        <app-code-sample [code]="replayCode" mark="refCount: true" />
      </section>

      <section>
        <h3>A service is often enough</h3>
        <p>
          The feed in this lesson holds signals, and the readers read them. No operator is needed.
          The service closes the connection when its page goes; which other things to close, and
          why, is in
          <a routerLink="/learn/server-sent-events/close-what-you-open">Close what you open</a>.
        </p>
      </section>

      <section>
        <h3>A second tab is another connection</h3>
        <p>
          Every tab runs its own page and opens its own EventSource; sharing inside one browser is a
          different problem, and <code>BroadcastChannel</code> passes messages between the tabs of
          one site. To turn a stream into signals for a template,
          <a routerLink="/learn/async-data/streams-into-signals">Streams into signals</a> has the
          details.
        </p>
      </section>
    </div>
  `,
  styleUrls: ['../../lesson/lesson.css'],
})
export class InDepth {
  protected readonly shareCode = `// In the service:
readonly events = this.source.pipe(share());`;

  protected readonly replayCode = `readonly events = this.source.pipe(
  shareReplay({ bufferSize: 1, refCount: true }),
);`;
}
