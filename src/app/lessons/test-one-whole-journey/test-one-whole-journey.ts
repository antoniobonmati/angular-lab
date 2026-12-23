import { Component, computed, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { brokenShopRoutes, Shop, shopRoutes } from './shop';

@Component({
  selector: 'app-test-one-whole-journey',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './test-one-whole-journey.html',
  styleUrls: ['../../lesson/lesson.css', './test-one-whole-journey.css'],
})
export class TestOneWholeJourney {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly demo = new DemoApp();
  /** Counts the runs, so that a run the switch or a later run replaced stays quiet. */
  private round = 0;

  protected readonly fixed = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  /** The steps of the journey, and after a run how each one went. */
  protected readonly steps = computed(() => {
    const passed = this.result()?.count;
    return ['Open the list', 'Press “Dune”', 'Press “Add to cart”'].map((step, index) => {
      if (passed === undefined) return step;
      return `${step}: ${index < passed ? 'passes' : index === passed ? 'fails' : 'not reached'}`;
    });
  });

  protected setFixed(fixed: boolean): void {
    this.fixed.set(fixed);
    this.guess.set(null);
    this.reset();
  }

  private reset(): void {
    this.round++;
    this.demo.stop();
    this.result.set(null);
    this.running.set(false);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.reset();
    const round = this.round;
    this.running.set(true);

    const host = this.stage().nativeElement;
    const routes = this.fixed() ? shopRoutes : brokenShopRoutes;
    const app = await this.demo.start(host, {
      root: Shop,
      providers: [provideRouter(routes, withComponentInputBinding())],
      url: '/',
    });
    if (!app || round !== this.round) return;

    const control = (words: string) =>
      [...host.querySelectorAll<HTMLElement>('a, button')].find(
        (element) => element.textContent?.trim() === words,
      );
    // Each step: what the visitor presses, and what they must find afterwards.
    const walk = [
      { found: () => !!control('Dune') },
      { press: 'Dune', found: () => !!control('Add to cart') },
      { press: 'Add to cart', found: () => !!host.textContent?.includes('In your cart: 1') },
    ];
    let count = 0;
    for (const step of walk) {
      if (step.press) {
        control(step.press)!.click();
        await app.whenStable();
        if (round !== this.round) return;
      }
      if (!step.found()) break;
      count++;
    }
    this.running.set(false);
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly partsTest = `import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BookPage, BrokenBookList } from './shop';

// Each page alone. Both pass, though a link of the list leads nowhere.
describe('the pages of the shop', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('lists the books', async () => {
    const fixture = TestBed.createComponent(BrokenBookList);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('Dune');
  });

  it('adds the book to the cart', async () => {
    const fixture = TestBed.createComponent(BookPage);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();

    fixture.nativeElement.querySelector('button').click();
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('In your cart: 1');
  });
});`;

  protected readonly journeyTest = `import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { shopRoutes } from './shop';

describe('the shop', () => {
  it('lets a visitor put a book from the list in the cart', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(shopRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    const press = async (words: string) => {
      const controls = [...page().querySelectorAll<HTMLElement>('a, button')];
      controls.find((control) => control.textContent?.trim() === words)!.click();
      await harness.fixture.whenStable();
    };

    await press('Dune');
    expect(TestBed.inject(Router).url).toBe('/books/1');

    await press('Add to cart');
    expect(page().textContent).toContain('In your cart: 1');
  });
});`;

  // Copied from a real run of journey.spec.ts with brokenShopRoutes in the place of shopRoutes.
  protected readonly failure = ` FAIL  journey.spec.ts > the shop > lets a visitor put a book from the list in the cart
AssertionError: expected '/book/1' to be '/books/1'
Expected: "/books/1"
Received: "/book/1"

 Test Files  1 failed (1)
      Tests  1 failed (1)`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly tasksCode = `import { Component, computed, inject, input, Service, signal } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';

@Service()
export class Tasks {
  readonly all = signal([
    { id: 1, title: 'Water the plants', done: false },
    { id: 2, title: 'Call Sam', done: false },
  ]);

  finish(id: number): void {
    this.all.update((all) => all.map((task) => (task.id === id ? { ...task, done: true } : task)));
  }
}

@Component({
  selector: 'app-task-list',
  imports: [RouterLink],
  template: \`
    <ul>
      @for (task of tasks.all(); track task.id) {
        <li>
          <a [routerLink]="['/tasks', task.id]">{{ task.title }}</a>
          {{ task.done ? '(done)' : '' }}
        </li>
      }
    </ul>
  \`,
})
export class TaskList {
  protected readonly tasks = inject(Tasks);
}

@Component({
  selector: 'app-task-page',
  imports: [RouterLink],
  template: \`
    <h2>{{ task()?.title }}</h2>
    <button type="button" (click)="tasks.finish(+id())">Done</button>
    <a routerLink="/">Back to the list</a>
  \`,
})
export class TaskPage {
  readonly id = input.required<string>();
  protected readonly tasks = inject(Tasks);
  protected readonly task = computed(() => this.tasks.all().find((task) => task.id === +this.id()));
}

export const taskRoutes: Routes = [
  { path: '', component: TaskList },
  { path: 'tasks/:id', component: TaskPage },
];`;

  protected readonly tasksTest = `import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { taskRoutes } from './tasks';

describe('the to-do list', () => {
  it('shows a task as done after it is finished on its page', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(taskRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create('/');
    const page = () => harness.routeNativeElement!;
    const press = async (words: string) => {
      const controls = [...page().querySelectorAll<HTMLElement>('a, button')];
      controls.find((control) => control.textContent?.trim() === words)!.click();
      await harness.fixture.whenStable();
    };

    await press('Water the plants');
    await press('Done');
    await press('Back to the list');

    expect(page().textContent).toContain('Water the plants (done)');
  });
});`;
}
