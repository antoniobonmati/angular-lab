import {
  ApplicationRef,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { counterProviders, PressCounter } from './demo';
import { InDepth } from './in-depth';
import { NO_REPLAY_HTML, REPLAY_HTML } from './server-html';
import { showServerPage, wake } from './server-page';

interface Result {
  readonly guess: number;
  readonly replay: boolean;
  /** What the page showed after the presses, with no code attached. */
  readonly before: number;
  /** What it showed once the application had started. */
  readonly after: number;
  readonly sameButton: boolean;
}

@Component({
  selector: 'app-the-page-is-html-then-it-wakes-up',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './the-page-is-html-then-it-wakes-up.html',
  styleUrls: ['../../lesson/lesson.css', './the-page-is-html-then-it-wakes-up.css'],
})
export class ThePageIsHtmlThenItWakesUp {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private app?: ApplicationRef;
  private waking = false;
  private round = 0;

  protected readonly withoutReplay = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly served = signal(false);
  protected readonly result = signal<Result | null>(null);

  /** The server's HTML as text, one tag to a line, the event script's code left out. */
  protected readonly serverCode = computed(() =>
    (this.withoutReplay() ? NO_REPLAY_HTML : REPLAY_HTML)
      .replace(/(id="ng-event-dispatch-contract">)[\s\S]*?(<\/script>)/, '$1…$2')
      .replaceAll('><', '>\n<'),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected setWithoutReplay(withoutReplay: boolean): void {
    this.stop();
    this.withoutReplay.set(withoutReplay);
    this.guess.set(null);
  }

  /** Shows the server's page, presses its button three times, and only then starts the app. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    // One start at a time: two applications of the same name would share their kept events.
    if (guess === null || this.waking) return;
    this.stop();
    const round = this.round;
    this.progress.complete(this.slug());

    const replay = !this.withoutReplay();
    const host = this.stage().nativeElement;
    this.served.set(true);
    showServerPage(host, replay ? REPLAY_HTML : NO_REPLAY_HTML);
    const button = host.querySelector('button')!;
    const shown = () => Number(host.querySelector('output')!.textContent);
    for (let press = 0; press < 3; press++) button.click();
    const before = shown();

    this.waking = true;
    const app = await wake(host, PressCounter, counterProviders(replay));
    this.waking = false;
    if (round !== this.round) {
      app.destroy();
      return;
    }
    this.app = app;
    this.result.set({
      guess,
      replay,
      before,
      after: shown(),
      sameButton: host.querySelector('button') === button,
    });
  }

  private stop(): void {
    this.round++;
    this.app?.destroy();
    this.app = undefined;
    this.stage().nativeElement.textContent = '';
    this.served.set(false);
    this.result.set(null);
  }

  protected readonly counterCode = `@Component({
  selector: 'app-press-counter',
  template: \`
    <p>Presses counted: <output>{{ presses() }}</output></p>
    <button type="button" (click)="press()">Press me</button>
  \`,
})
export class PressCounter {
  protected readonly presses = signal(0);
  // press() adds one
}`;

  // The "Now build it" solution: the source of like-button.ts. build-it.spec.ts renders that file
  // on the server, wakes it, and checks that this is the same code.
  protected readonly likeCode = `@Component({
  selector: 'app-like-button',
  template: '<button type="button" (click)="like()">Like ({{ likes() }})</button>',
})
export class LikeButton {
  protected readonly likes = signal(0);

  protected like(): void {
    this.likes.update((likes) => likes + 1);
  }
}`;

  protected readonly configCode = `// app.config.ts, as ng new --ssr writes it
providers: [provideClientHydration()],`;
}
