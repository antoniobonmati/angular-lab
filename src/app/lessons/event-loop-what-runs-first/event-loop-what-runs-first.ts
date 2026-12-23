import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { record, withThen, withTimeout } from './demo';
import { InDepth } from './in-depth';
import { LogLine, RunLog } from './run-log';

/** How long the replay waits between two lines. */
const STEP = 600;

@Component({
  selector: 'app-event-loop-what-runs-first',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RunLog],
  templateUrl: './event-loop-what-runs-first.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class EventLoopWhatRunsFirst {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private destroyed = false;
  /** A new number drops the replay before it. */
  private round = 0;

  protected readonly timeoutInside = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly lines = signal<readonly LogLine[]>([]);
  protected readonly result = signal<{
    guess: number;
    position: number;
    timeoutInside: boolean;
  } | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setTimeoutInside(timeoutInside: boolean): void {
    this.round++;
    this.timeoutInside.set(timeoutInside);
    this.guess.set(null);
    this.lines.set([]);
    this.result.set(null);
  }

  /** Runs the code at full speed, then shows what it recorded one line at a time. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = ++this.round;
    this.lines.set([]);
    this.result.set(null);
    const timeoutInside = this.timeoutInside();
    const recorded = await record(timeoutInside ? withTimeout : withThen);
    const lines = recorded.map((text): LogLine => ({ text, ran: this.ran(text, timeoutInside) }));
    const still = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    for (let shown = 1; shown <= lines.length; shown++) {
      if (this.destroyed || this.round !== round) return;
      this.lines.set(lines.slice(0, shown));
      if (!still && shown < lines.length) {
        await new Promise((resolve) => setTimeout(resolve, STEP));
      }
    }
    if (this.destroyed || this.round !== round) return;
    this.result.set({ guess, position: recorded.indexOf('after A') + 1, timeoutInside });
  }

  /** How the code above gave each line its turn. */
  private ran(text: string, timeoutInside: boolean): LogLine['ran'] {
    if (text === 'script') return 'the script, a task';
    if (text === 'promise' || (text === 'after A' && !timeoutInside)) return 'microtask';
    return 'task';
  }

  protected readonly thenCode = `setTimeout(() => {
  log('timer A');
  Promise.resolve().then(() => log('after A'));
});
setTimeout(() => log('timer B'));
Promise.resolve().then(() => log('promise'));
log('script');`;

  protected readonly timeoutCode = `setTimeout(() => {
  log('timer A');
  setTimeout(() => log('after A'));
});
setTimeout(() => log('timer B'));
Promise.resolve().then(() => log('promise'));
log('script');`;

  // The "Now build it" solution: the source of render-order.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly orderCode = `@Component({
  selector: 'app-render-order',
  template: \`
    <button type="button" (click)="add()">Add</button>
    <output #shown>{{ count() }}</output>
    <ol>
      @for (line of seen(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  \`,
})
export class RenderOrder {
  readonly count = signal(0);
  readonly seen = signal<readonly string[]>([]);
  private readonly shown = viewChild.required<ElementRef<HTMLElement>>('shown');
  private readonly injector = inject(Injector);

  add(): void {
    this.count.update((count) => count + 1);
    this.seen.set([]);
    this.read('in the click');
    queueMicrotask(() => this.read('in a microtask'));
    afterNextRender(() => this.read('after the render'), { injector: this.injector });
  }

  /** Notes what the page shows right now. */
  private read(when: string): void {
    const text = this.shown().nativeElement.textContent;
    this.seen.update((seen) => [...seen, \`\${when}: \${text}\`]);
  }
}`;
}
