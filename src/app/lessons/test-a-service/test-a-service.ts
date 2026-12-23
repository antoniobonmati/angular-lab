import { Component, EnvironmentInjector, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Outcome, runBothTests } from './checks';

@Component({
  selector: 'app-test-a-service',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './test-a-service.html',
  styleUrls: ['../../lesson/lesson.css', './test-a-service.css'],
})
export class TestAService {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly injector = inject(EnvironmentInjector);

  protected readonly fresh = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly outcomes = signal<readonly Outcome[]>([]);

  protected setFresh(fresh: boolean): void {
    this.fresh.set(fresh);
    this.guess.set(null);
    this.result.set(null);
    this.outcomes.set([]);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const outcomes = runBothTests(this.injector, this.fresh());
    this.outcomes.set(outcomes);
    this.result.set({ guess, count: outcomes[1].found });
    this.progress.complete(this.slug());
  }

  protected readonly sharedTest = `import { Cart } from './cart';

// One cart for every test: the second one finds what the first one left.
describe('one Cart for all the tests', () => {
  const cart = new Cart();

  it('counts a book that is added', () => {
    cart.add('Emma');

    expect(cart.count()).toBe(1);
  });

  // it.fails passes while its check fails, so this file can stay in the project.
  it.fails('counts only its own book', () => {
    cart.add('Dracula');

    expect(cart.count()).toBe(1);
  });
});`;

  protected readonly freshTest = `import { TestBed } from '@angular/core/testing';
import { Cart } from './cart';

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    cart = TestBed.inject(Cart);
  });

  it('counts a book that is added', () => {
    cart.add('Emma');

    expect(cart.count()).toBe(1);
  });

  it('counts only its own book', () => {
    cart.add('Dracula');

    expect(cart.count()).toBe(1);
  });
});`;

  // Copied from a real run of shared-cart.spec.ts with it in the place of it.fails.
  protected readonly failure = ` FAIL  shared-cart.spec.ts > one Cart for all the tests > counts only its own book
AssertionError: expected 2 to be 1

 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)`;

  protected readonly checkoutTest = `import { TestBed } from '@angular/core/testing';
import { Checkout, Prices } from './checkout';

describe('Checkout', () => {
  it('adds up the prices it is given', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: Prices, useValue: { of: () => 5 } }],
    });

    expect(TestBed.inject(Checkout).total(['Emma', 'Dracula'])).toBe(10);
  });
});`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly listCode = `import { computed, Service, signal } from '@angular/core';

@Service()
export class TodoList {
  private readonly todos = signal<readonly { title: string; done: boolean }[]>([]);
  readonly remaining = computed(() => this.todos().filter((todo) => !todo.done).length);

  add(title: string): void {
    this.todos.update((todos) => [...todos, { title, done: false }]);
  }

  finish(title: string): void {
    this.todos.update((todos) =>
      todos.map((todo) => (todo.title === title ? { ...todo, done: true } : todo)),
    );
  }
}`;

  protected readonly listTest = `import { TestBed } from '@angular/core/testing';
import { TodoList } from './todo-list';

describe('TodoList', () => {
  let list: TodoList;

  beforeEach(() => {
    list = TestBed.inject(TodoList);
  });

  it('counts what is left to do', () => {
    list.add('Water the plants');
    list.add('Call Sam');

    list.finish('Call Sam');

    expect(list.remaining()).toBe(1);
  });

  it('starts empty', () => {
    expect(list.remaining()).toBe(0);
  });
});`;
}
