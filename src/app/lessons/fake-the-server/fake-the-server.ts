import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  Component,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  signal,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { BookList } from './book-list';

@Component({
  selector: 'app-fake-the-server',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './fake-the-server.html',
  styleUrls: ['../../lesson/lesson.css', './fake-the-server.css'],
})
export class FakeTheServer {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly parent = inject(EnvironmentInjector);
  private server?: EnvironmentInjector;

  protected readonly answers = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly running = signal(false);
  protected readonly held = signal('');
  protected readonly books = signal<BookList | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.server?.destroy());
  }

  protected setAnswers(answers: boolean): void {
    this.answers.set(answers);
    this.guess.set(null);
    this.reset();
  }

  private reset(): void {
    this.server?.destroy();
    this.server = undefined;
    this.books.set(null);
    this.held.set('');
    this.result.set(null);
    this.running.set(false);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.reset();
    // What a test sets up with TestBed, here in an injector of its own.
    const server = createEnvironmentInjector(
      [provideHttpClient(), provideHttpClientTesting(), BookList],
      this.parent,
    );
    this.server = server;
    const books = server.get(BookList);
    this.books.set(books);
    books.load();
    const [request] = server.get(HttpTestingController).match('/api/books');
    this.held.set(`${request.request.method} ${request.request.url}`);

    this.running.set(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    // The switch or another run has replaced this server in the meantime.
    if (server !== this.server) return;
    if (this.answers()) request.flush([{ title: 'Emma' }, { title: 'Dracula' }]);
    this.running.set(false);
    this.result.set({ guess, count: books.titles().length });
    this.progress.complete(this.slug());
  }

  protected readonly serviceCode = `@Service()
export class BookList {
  private readonly http = inject(HttpClient);
  readonly titles = signal<readonly string[]>([]);
  readonly error = signal('');

  load(): void {
    this.error.set('');
    this.http.get<{ title: string }[]>('/api/books').subscribe({
      next: (books) => this.titles.set(books.map((book) => book.title)),
      error: () => this.error.set('The books did not load. Try again.'),
    });
  }
}`;

  protected readonly spec = `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BookList } from './book-list';

describe('BookList', () => {
  let books: BookList;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    books = TestBed.inject(BookList);
    server = TestBed.inject(HttpTestingController);
  });

  // Fails the test if a request is still waiting.
  afterEach(() => server.verify());

  it('shows the books the server sends', () => {
    books.load();
    expect(books.titles()).toEqual([]);

    server.expectOne('/api/books').flush([{ title: 'Emma' }, { title: 'Dracula' }]);

    expect(books.titles()).toEqual(['Emma', 'Dracula']);
  });

  it('says so when the server fails', () => {
    books.load();

    server.expectOne('/api/books').flush(null, { status: 500, statusText: 'Server Error' });

    expect(books.error()).toBe('The books did not load. Try again.');
  });
});`;

  // Copied from a real run of book-list.spec.ts.
  protected readonly output = ` Test Files  1 passed (1)
      Tests  2 passed (2)`;

  protected readonly resourceSpec = `import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('httpResource', () => {
  it('asks after a tick, and has the answer once the app is stable', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const books = TestBed.runInInjectionContext(() => httpResource<string[]>(() => '/api/books'));

    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('/api/books').flush(['Emma']);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(books.value()).toEqual(['Emma']);
  });
});`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly quotesCode = `import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

@Service()
export class Quotes {
  private readonly http = inject(HttpClient);
  readonly quote = signal('');

  load(): void {
    this.http.get<{ text: string }>('/api/quote').subscribe({
      next: ({ text }) => this.quote.set(text),
      error: () => this.quote.set('No quote today.'),
    });
  }
}`;

  protected readonly quotesTest = `import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Quotes } from './quotes';

describe('Quotes', () => {
  let quotes: Quotes;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    quotes = TestBed.inject(Quotes);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  it('keeps the quote the server sends', () => {
    quotes.load();

    server.expectOne('/api/quote').flush({ text: 'Less is more.' });

    expect(quotes.quote()).toBe('Less is more.');
  });

  it('says so when the server fails', () => {
    quotes.load();

    server.expectOne('/api/quote').flush(null, { status: 500, statusText: 'Server Error' });

    expect(quotes.quote()).toBe('No quote today.');
  });
});`;
}
