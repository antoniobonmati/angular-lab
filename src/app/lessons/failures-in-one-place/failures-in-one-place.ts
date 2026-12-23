import { Component, DestroyRef, EnvironmentInjector, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { everything, readsOnly, send } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-failures-in-one-place',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './failures-in-one-place.html',
  styleUrls: ['../../lesson/lesson.css', './failures-in-one-place.css'],
})
export class FailuresInOnePlace {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly injector = inject(EnvironmentInjector);
  private destroyed = false;
  /** A new number drops what the run before still reports. */
  private round = 0;

  protected readonly all = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly arrived = signal(0);
  protected readonly failures = signal<readonly string[]>([]);
  protected readonly result = signal<{ guess: number; count: number; all: boolean } | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setAll(all: boolean): void {
    this.clear();
    this.all.set(all);
    this.guess.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.clear();
    const all = this.all();
    const current = () => !this.destroyed && this.round === round;

    await send(this.injector, all ? everything : readsOnly, {
      arrived: () => current() && this.arrived.update((count) => count + 1),
      failed: (line) => current() && this.failures.update((lines) => [...lines, line]),
    });
    if (current()) this.result.set({ guess, count: this.arrived(), all });
  }

  private clear(): number {
    this.arrived.set(0);
    this.failures.set([]);
    this.result.set(null);
    return ++this.round;
  }

  protected readonly interceptorCode = `export const handleFailures: HttpInterceptorFn = (request, next) => {
  const failures = inject(Failures);
  return next(request).pipe(
    retry({
      count: 2,
      delay: (error: HttpErrorResponse) =>
        request.method === 'GET' && error.status >= 500
          ? timer(200)
          : throwError(() => error),
    }),
    catchError((error: HttpErrorResponse) => {
      failures.add(request, error);
      return throwError(() => error);
    }),
  );
};`;

  // The "Now build it" solution: the source of loader.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly loaderCode = `@Service()
export class Failures {
  readonly last = signal('');
}

@Service()
export class Server {
  readonly requests = signal(0);
}

export const handleFailures: HttpInterceptorFn = (request, next) => {
  const failures = inject(Failures);
  return next(request).pipe(
    retry({
      count: 2,
      delay: (error: HttpErrorResponse) =>
        request.method === 'GET' && error.status === 503 ? timer(100) : throwError(() => error),
    }),
    catchError((error: HttpErrorResponse) => {
      failures.last.set(request.method === 'GET' ? 'Could not load.' : 'Could not save.');
      return throwError(() => error);
    }),
  );
};

/** Stands in for a server: it is busy, except for every third request that reads. */
export const busyServer: HttpInterceptorFn = (request) => {
  const server = inject(Server);
  // defer: counts each try, not each call of this function.
  return defer(() => {
    server.requests.update((requests) => requests + 1);
    return request.method === 'GET' && server.requests() % 3 === 0
      ? of(new HttpResponse({ body: 'Loaded.' }))
      : throwError(() => new HttpErrorResponse({ status: 503 }));
  });
};

export const loaderProvider = provideHttpClient(withInterceptors([handleFailures, busyServer]));

@Component({
  selector: 'app-loader',
  template: \`
    <button type="button" (click)="load()">Load</button>
    <button type="button" (click)="save()">Save</button>
    <p role="status">{{ answer() }}</p>
    <p>Requests: {{ server.requests() }}</p>
    <p role="alert">{{ failures.last() }}</p>
  \`,
})
export class Loader {
  private readonly http = inject(HttpClient);
  protected readonly server = inject(Server);
  protected readonly failures = inject(Failures);
  readonly answer = signal('');

  load(): void {
    this.send(this.http.get<string>('/books'));
  }

  save(): void {
    this.send(this.http.post<string>('/books', {}));
  }

  private send(request: Observable<string>): void {
    this.answer.set('');
    this.failures.last.set('');
    this.server.requests.set(0);
    // The interceptor has already said what went wrong.
    request.subscribe({ next: (body) => this.answer.set(body), error: () => undefined });
  }
}`;
}
