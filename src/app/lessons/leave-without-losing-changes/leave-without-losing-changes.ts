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
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { DemoRouter } from '../keep-filters-in-the-url/demo-router';
import { GUARDED_ROUTES, OPEN_ROUTES } from './notes';

@Component({
  selector: 'app-leave-without-losing-changes',
  imports: [BuildIt, CodeSample, DemoRouter, Experiment],
  templateUrl: './leave-without-losing-changes.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class LeaveWithoutLosingChanges {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(DemoRouter);

  protected readonly guarded = signal(false);
  protected readonly routes = computed(() => (this.guarded() ? GUARDED_ROUTES : OPEN_ROUTES));
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setGuarded(guarded: boolean): void {
    this.guarded.set(guarded);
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
    const note = () => demo.element.querySelector('textarea')!;
    note().value = 'Milk\nEggs\nTea';
    note().dispatchEvent(new Event('input'));
    demo.render();
    demo.click('[data-go="notes"]');
    await demo.pause();
    demo.render();
    if (demo.element.querySelector('.stay')) {
      const stayed = demo.navigation();
      demo.click('.stay');
      await stayed;
      await demo.settled();
    } else {
      await demo.settled();
      await demo.press('[data-go="shopping"]');
    }
    demo.render();
    const count = note().value.split('\n').length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly openCode = `{ path: 'shopping', component: NotePage }

// The draft lives in the component, and goes with it.
readonly draft = linkedSignal(() => this.notes.shopping());`;

  protected readonly guardCode = `{
  path: 'shopping',
  component: NotePage,
  canDeactivate: [(page: NotePage) => page.canLeave()],
}

// In NotePage. The buttons answer the promise.
canLeave(): boolean | Promise<boolean> {
  if (this.draft() === this.notes.shopping()) return true;
  return new Promise((resolve) => this.asking.set(resolve));
}`;

  protected readonly unloadCode = `@Component({
  // ...
  host: { '(window:beforeunload)': 'warn($event)' },
})
export class NotePage {
  warn(event: BeforeUnloadEvent): void {
    if (this.draft() !== this.notes.shopping()) event.preventDefault();
  }
}`;

  protected readonly backCode = `provideRouter(routes, withRouterConfig({ canceledNavigationResolution: 'computed' }));`;

  // The "Now build it" solution: the source of the files that build-it.spec.ts runs, and it
  // checks that this is the same code.
  protected readonly pageSolution = `@Component({
  selector: 'app-draft-page',
  imports: [RouterLink],
  template: \`
    <label>
      Letter
      <textarea #text [value]="draft()" (input)="draft.set(text.value)"></textarea>
    </label>
    <button type="button" (click)="save()">Save</button>
    <a routerLink="/">Home</a>
  \`,
})
export class DraftPage {
  private readonly saved = signal('');
  readonly draft = signal('');

  save(): void {
    this.saved.set(this.draft());
  }

  canLeave(): boolean {
    return this.draft() === this.saved() || confirm('Leave without saving?');
  }
}`;
  protected readonly routesSolution = `export const draftRoutes: Routes = [
  {
    path: 'draft',
    component: DraftPage,
    canDeactivate: [(page: DraftPage) => page.canLeave()],
  },
];`;
}
