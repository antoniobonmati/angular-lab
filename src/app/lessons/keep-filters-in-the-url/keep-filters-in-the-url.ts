import {
  ChangeDetectorRef,
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoRouter } from '../../lesson/demo-router/demo-router';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { SIGNAL_ROUTES, URL_ROUTES } from './book-shop';

@Component({
  selector: 'app-keep-filters-in-the-url',
  imports: [BuildIt, CodeSample, DemoRouter, Experiment],
  templateUrl: './keep-filters-in-the-url.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class KeepFiltersInTheUrl {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(DemoRouter);

  protected readonly inUrl = signal(false);
  protected readonly routes = computed(() => (this.inUrl() ? URL_ROUTES : SIGNAL_ROUTES));
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setInUrl(inUrl: boolean): void {
    this.inUrl.set(inUrl);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    // A new demo, drawn at once, so that the page can use it.
    this.result.set(null);
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo();
    await demo.ready;
    await demo.press('[data-topic="history"]');
    await demo.press('[data-book="3"]');
    await demo.back();
    await demo.settled();
    const count = demo.element.querySelectorAll('.books li').length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly signalCode = `readonly topic = signal('all');
readonly shown = computed(() => inTopic(this.topic()));

choose(topic: string): void {
  this.topic.set(topic);
}`;

  protected readonly urlCode = `// app.config.ts
provideRouter(routes, withComponentInputBinding()),

// The list. In /?topic=history, "history" arrives here.
readonly topic = input<string>();
readonly shown = computed(() => inTopic(this.topic()));
private readonly router = inject(Router);

choose(topic: string): void {
  this.router.navigate([], {
    queryParams: { topic: topic === 'all' ? null : topic },
    replaceUrl: true,
  });
}`;

  protected readonly defaultCode = `// No ?page in the address gives undefined, so the transform
// supplies the 1. It also turns the text '2' into the number 2.
readonly page = input(1, {
  transform: (value: unknown) => numberAttribute(value, 1),
});`;

  protected readonly mergeCode = `// /?page=2 becomes /?page=2&topic=history
this.router.navigate([], {
  queryParams: { topic: 'history' },
  queryParamsHandling: 'merge',
});`;

  // The "Now build it" solution: the source of the files that build-it.spec.ts runs, and it
  // checks that this is the same code.
  protected readonly listCode = `@Component({
  selector: 'app-fruit-list',
  imports: [RouterLink],
  template: \`
    <nav aria-label="Colour">
      <a routerLink="." [queryParams]="{}">All</a>
      <a routerLink="." [queryParams]="{ colour: 'red' }">Red</a>
      <a routerLink="." [queryParams]="{ colour: 'yellow' }">Yellow</a>
    </nav>
    <ul>
      @for (fruit of shown(); track fruit.name) {
        <li>{{ fruit.name }}</li>
      }
    </ul>
  \`,
})
export class FruitList {
  readonly colour = input<string>();
  private readonly fruits = [
    { name: 'Cherry', colour: 'red' },
    { name: 'Banana', colour: 'yellow' },
    { name: 'Strawberry', colour: 'red' },
    { name: 'Lemon', colour: 'yellow' },
  ];
  readonly shown = computed(() => {
    const colour = this.colour();
    return colour ? this.fruits.filter((fruit) => fruit.colour === colour) : this.fruits;
  });
}`;
  protected readonly routesCode = `export const fruitRoutes: Routes = [{ path: 'fruit', component: FruitList }];

// In app.config.ts, add this to providers.
export const fruitRouter = provideRouter(fruitRoutes, withComponentInputBinding());`;
}
