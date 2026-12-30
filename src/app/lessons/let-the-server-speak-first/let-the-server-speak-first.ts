import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { AskedUpdates, PushedUpdates, UPDATES } from './demo';
import { InDepth } from './in-depth';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Component({
  selector: 'app-let-the-server-speak-first',
  imports: [BuildIt, CodeSample, Experiment, InDepth, AskedUpdates, PushedUpdates],
  templateUrl: './let-the-server-speak-first.html',
  styleUrls: ['../../lesson/lesson.css', './code-wrap.css'],
})
export class LetTheServerSpeakFirst {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly asked = viewChild.required(AskedUpdates);
  private readonly pushed = viewChild.required(PushedUpdates);
  private destroyed = false;

  protected readonly withEvents = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; events: boolean } | null>(
    null,
  );
  /** A new number draws a new demo, and drops the run of the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setWithEvents(withEvents: boolean): void {
    this.withEvents.set(withEvents);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Brings the same five updates by asking, or by listening. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();

    const dropped = () => this.destroyed || this.round() !== round;

    if (this.withEvents()) {
      const server = new DemoEventServer();
      try {
        this.pushed().listen(server);
        await pause(0);
        if (dropped()) return;
        let elapsed = 0;
        for (const update of UPDATES) {
          await pause(update.at - elapsed);
          elapsed = update.at;
          if (dropped()) return;
          server.send(
            `id: ${UPDATES.indexOf(update) + 1}\nevent: ${update.type}\ndata: ${JSON.stringify({ order: update.order })}\n\n`,
          );
        }
        await pause(100);
        if (dropped()) return;
        this.result.set({ guess, count: 1, events: true });
      } finally {
        server.close();
      }
      return;
    }

    const asked = this.asked();
    let elapsed = 0;
    for (let at = 400; at <= 3400; at += 600) {
      await pause(at - elapsed);
      elapsed = at;
      if (dropped()) return;
      asked.ask(at);
    }
    await pause(100);
    if (dropped()) return;
    const brought = asked.broughtCount();
    this.result.set({ guess, count: brought, events: false });
  }

  // The practice server, shown in full. build-it.spec.ts checks that this is server.mjs on disk.
  protected readonly serverCode = `// A practice server. Start it with: node server.mjs
import { createServer } from 'node:http';

const steps = ['order-placed', 'order-paid', 'order-shipped'];
const history = [];
const open = new Set();

const write = (response, { id, type, order }) =>
  response.write(\`id: \${id}\\nevent: \${type}\\ndata: \${JSON.stringify({ order })}\\n\\n\`);

// Every two seconds the next thing happens to an order.
setInterval(() => {
  const count = history.length;
  const event = {
    id: count + 1,
    type: steps[count % 3],
    order: Math.floor(count / 3) + 1,
  };
  history.push(event);
  for (const response of open) write(response, event);
}, 2000);

const server = createServer((request, response) => {
  response.setHeader('Access-Control-Allow-Origin', '*');

  if (request.url === '/orders/stream') {
    response.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
    });
    response.write('retry: 1000\\n\\n');
    // A page that comes back says what it saw last; send what it missed.
    const last = Number(request.headers['last-event-id'] ?? history.length);
    for (const event of history.slice(last)) write(response, event);
    open.add(response);
    request.on('close', () => open.delete(response));
    return;
  }

  if (request.url === '/drop') for (const response of open) response.end();
  response.setHeader('Content-Type', 'application/json');
  response.end(JSON.stringify({ events: history.length, open: open.size }));
});

server.listen(4300, () => console.log('Orders on http://localhost:4300'));`;

  protected readonly askCode = `setInterval(async () => {
  const updates = await firstValueFrom(this.http.get<Update[]>('/api/orders'));
  this.show(updates);
}, 600);`;

  protected readonly listenCode = `const source = new EventSource('/api/orders');
for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
  source.addEventListener(name, (event) => this.show(name, event.data));
}`;

  // The "Now build it" solution: the source of live-orders.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly liveCode = `@Component({
  selector: 'app-orders-live',
  template: \`
    <p>Orders live from the practice server:</p>
    <ul>
      @for (line of heard(); track $index) {
        <li>{{ line }}</li>
      }
    </ul>
  \`,
})
export class OrdersLive {
  readonly heard = signal<string[]>([]);

  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    for (const name of ['order-placed', 'order-paid', 'order-shipped']) {
      source.addEventListener(name, (event) => this.hear(name, event));
    }
    inject(DestroyRef).onDestroy(() => source.close());
  }

  private hear(name: string, event: MessageEvent<string>): void {
    const { order } = JSON.parse(event.data) as { order: number };
    this.heard.update((all) => [...all, \`\${name}: order \${order}\`]);
  }
}`;
}
