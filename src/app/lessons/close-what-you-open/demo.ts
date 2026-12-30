import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
import { DemoEventServer } from '../../demo-api/demo-event-source';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** One visit: a page that opens a connection when it is shown. */
@Component({
  selector: 'app-visited-page',
  template: '<p>This page is on screen.</p>',
  styles: `
    p {
      margin: 0 0 12px;
      padding: 10px 14px;
      border: 2px dashed var(--line);
      border-radius: 12px;
    }
  `,
})
export class VisitedPage implements OnInit {
  readonly server = input.required<DemoEventServer>();
  /** Whether this page closes its connection when it is destroyed. */
  readonly closes = input.required<boolean>();

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const source = this.server().connect('/orders/stream');
    if (this.closes()) this.destroyRef.onDestroy(() => source.close());
  }
}

/**
 * The demo: a visitor opens and leaves a page three times. Each visit creates a real component,
 * and leaving destroys it. The leaks are the point, and they end when this demo is destroyed.
 */
@Component({
  selector: 'app-event-visits',
  imports: [VisitedPage],
  template: `
    <p class="open">Connections open: {{ open() }}</p>
    @if (onScreen()) {
      <app-visited-page [server]="server()!" [closes]="closes()" />
    }
    <ul>
      @for (line of log(); track line) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
  styleUrl: './demo.css',
})
export class Visits {
  /** Whether each page closes its connection when it is destroyed. */
  readonly closes = input(false);

  protected readonly log = signal<string[]>([]);
  protected readonly onScreen = signal(false);
  protected readonly server = signal<DemoEventServer | null>(null);
  protected readonly open = computed(() => this.server()?.open() ?? 0);

  private dropped = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.dropped = true;
      this.server()?.close();
    });
  }

  /** Shows and leaves three pages, and answers with how many connections are still open. */
  async run(): Promise<number | null> {
    const server = new DemoEventServer();
    this.server.set(server);
    for (let visit = 1; visit <= 3; visit++) {
      this.onScreen.set(true);
      this.log.update((log) => [...log, `Visit ${visit}: the page is created, and connects`]);
      await pause(900);
      if (this.dropped) return null;
      this.onScreen.set(false);
      const after = this.closes() ? 'and closes it' : 'and nothing closes it';
      this.log.update((log) => [...log, `Visit ${visit}: the page is destroyed, ${after}`]);
      await pause(200);
      if (this.dropped) return null;
    }
    await pause(200);
    if (this.dropped) return null;
    return server.open();
  }
}
