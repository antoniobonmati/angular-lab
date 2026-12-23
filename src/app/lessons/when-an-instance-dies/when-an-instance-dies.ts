import {
  Component,
  computed,
  createComponent,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  input,
  signal,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { EditorPanel, EditorPanelWithStores, LifeLog, STORE_PROVIDERS } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly onRoute: boolean;
  readonly log: readonly string[];
}

const STORES = [
  { name: 'DraftStore', how: 'listed as a class' },
  { name: 'HistoryStore', how: 'useClass' },
  { name: 'ClockStore', how: 'useFactory' },
];

const FACTORY_LINE = '{ provide: ClockStore, useFactory: () => new ClockStore() },';

@Component({
  selector: 'app-when-an-instance-dies',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './when-an-instance-dies.html',
  styleUrls: ['../../lesson/lesson.css', './when-an-instance-dies.css'],
})
export class WhenAnInstanceDies {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly appInjector = inject(EnvironmentInjector);

  protected readonly onRoute = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);

  protected readonly stores = computed(() => {
    const log = this.result()?.log;
    return STORES.map((store) => ({
      ...store,
      ran: !!log,
      hook: log?.includes(`${store.name}: ngOnDestroy`),
      callback: log?.includes(`${store.name}: DestroyRef callback`),
    }));
  });

  protected readonly factoryLine = FACTORY_LINE;

  protected readonly storeCode = `@Service({ autoProvided: false })
export class ClockStore implements OnDestroy {
  constructor() {
    inject(DestroyRef).onDestroy(() => log('DestroyRef callback'));
  }

  ngOnDestroy(): void {
    log('ngOnDestroy');
  }
}
// DraftStore and HistoryStore are written the same way.`;

  protected readonly providersCode = computed(() =>
    this.onRoute()
      ? `export const routes: Routes = [
  {
    path: 'editor',
    component: EditorPanel,
    providers: [
      DraftStore,
      { provide: HistoryStore, useClass: HistoryStore },
      ${FACTORY_LINE}
    ],
  },
];`
      : `@Component({
  selector: 'app-editor-panel',
  providers: [
    DraftStore,
    { provide: HistoryStore, useClass: HistoryStore },
    ${FACTORY_LINE}
  ],
  templateUrl: './editor-panel.html',
})
export class EditorPanel {
  readonly draft = inject(DraftStore);
  readonly history = inject(HistoryStore);
  readonly clock = inject(ClockStore);
}`,
  );

  // The "Now build it" solution: the source of the three files. build-it.spec.ts runs them and
  // checks that this is the same code.
  protected readonly tickerCode = `@Service({ autoProvided: false })
export class Ticker {
  readonly seconds = signal(0);

  constructor() {
    const id = setInterval(() => {
      this.seconds.update((seconds) => seconds + 1);
      console.log('tick');
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}`;

  protected readonly stopwatchCode = `@Component({
  selector: 'app-stopwatch',
  providers: [Ticker],
  template: '<p>{{ ticker.seconds() }} s</p>',
})
export class Stopwatch {
  protected readonly ticker = inject(Ticker);
}`;

  protected readonly pageCode = `@Component({
  selector: 'app-stopwatch-page',
  imports: [Stopwatch],
  template: \`
    <button type="button" (click)="shown.set(!shown())">Show or hide</button>
    @if (shown()) {
      <app-stopwatch />
    }
  \`,
})
export class StopwatchPage {
  protected readonly shown = signal(false);
}`;

  protected readonly cleanupLine = 'inject(DestroyRef).onDestroy(() => clearInterval(id));';

  protected moveProviders(onRoute: boolean): void {
    this.onRoute.set(onRoute);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Creates a real panel, destroys it, and reads what Angular called on the way out. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const onRoute = this.onRoute();
    const log = new LifeLog();

    // What a route with providers gets: an environment injector of its own.
    const injector = createEnvironmentInjector(
      [{ provide: LifeLog, useValue: log }, ...(onRoute ? STORE_PROVIDERS : [])],
      this.appInjector,
      'Demo /editor route',
    );
    const panel = createComponent(onRoute ? EditorPanel : EditorPanelWithStores, {
      environmentInjector: injector,
    });
    panel.destroy();
    // Leaving a route does not do this by default: the demo destroys its injector itself.
    injector.destroy();

    const count = log.lines.filter((line) => line.endsWith(': ngOnDestroy')).length;
    this.result.set({ guess, count, onRoute, log: log.lines });
    this.progress.complete(this.slug());
  }
}
