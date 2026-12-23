// The same three requests, made two ways. The demo's own injector notes what happens to each.
import {
  HttpClient,
  HttpInterceptorFn,
  HttpResponse,
  httpResource,
  provideHttpClient,
  withInterceptors,
  withRequestsMadeViaParent,
} from '@angular/common/http';
import {
  Component,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, tap } from 'rxjs';
import type { Book } from '../../demo-api/demo-api';

/** The books in the order they are asked for. Each answer takes its own time. */
export const ASKS = [
  { id: 1, name: 'Frankenstein', delay: 900 },
  { id: 2, name: 'Dracula', delay: 300 },
  { id: 3, name: 'Emma', delay: 600 },
] as const;

const address = (id: number) => `/api/books/${id}?delay=${ASKS[id - 1].delay}`;

/** An injector whose HttpClient notes each request and hands it on to the application's. */
function notingInjector(note: (line: string) => void): EnvironmentInjector {
  const log: HttpInterceptorFn = (request, next) => {
    const { name } = ASKS.find((ask) => request.url.startsWith(`/api/books/${ask.id}?`))!;
    let answered = false;
    note(`asked for ${name}`);
    return next(request).pipe(
      tap((event) => {
        if (!(event instanceof HttpResponse)) return;
        answered = true;
        note(`answered: ${name}`);
      }),
      // Runs when somebody stops listening too: that is a cancelled request.
      finalize(() => {
        if (!answered) note(`cancelled: ${name}`);
      }),
    );
  };
  const injector = createEnvironmentInjector(
    [provideHttpClient(withRequestsMadeViaParent(), withInterceptors([log]))],
    inject(EnvironmentInjector),
  );
  inject(DestroyRef).onDestroy(() => injector.destroy());
  return injector;
}

const VIEW = `
  <div class="books">
    @for (ask of asks; track ask.id) {
      <button type="button" class="btn" (click)="open(ask.id)">
        {{ ask.name }} <small>{{ ask.delay }} ms</small>
      </button>
    }
  </div>
  <p>On screen: <output class="shown">{{ title() }}</output></p>
  <ol aria-label="What happened">
    @for (line of lines(); track $index) {
      <li>{{ line }}</li>
    }
  </ol>
`;

abstract class Shelf {
  protected readonly asks = ASKS;
  readonly lines = signal<readonly string[]>([]);
  protected readonly injector = notingInjector((line) =>
    this.lines.update((lines) => [...lines, line]),
  );

  abstract open(id: number): void;
  /** The book on screen. */
  abstract shown(): Book | undefined;
  protected abstract title(): string;
}

/** Subscribes to every request, and writes each answer when it arrives. */
@Component({ selector: 'app-subscribe-shelf', template: VIEW, styleUrl: './shelf.css' })
export class SubscribeShelf extends Shelf {
  private readonly http = this.injector.get(HttpClient);
  private readonly destroyRef = inject(DestroyRef);
  private readonly book = signal<Book | undefined>(undefined);

  readonly shown = this.book.asReadonly();
  protected readonly title = computed(() => this.book()?.title ?? 'nothing yet');

  open(id: number): void {
    this.http
      .get<Book>(address(id))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((book) => this.book.set(book));
  }
}

/** Keeps the wanted id in a signal. The resource asks for it, one request at a time. */
@Component({ selector: 'app-resource-shelf', template: VIEW, styleUrl: './shelf.css' })
export class ResourceShelf extends Shelf {
  private readonly id = signal<number | undefined>(undefined);
  private readonly book = httpResource<Book>(
    () => {
      const id = this.id();
      return id === undefined ? undefined : address(id);
    },
    { injector: this.injector },
  );

  readonly shown = computed(() => (this.book.hasValue() ? this.book.value() : undefined));
  protected readonly title = computed(
    () => this.shown()?.title ?? (this.book.isLoading() ? 'loading…' : 'nothing yet'),
  );

  open(id: number): void {
    this.id.set(id);
  }
}
