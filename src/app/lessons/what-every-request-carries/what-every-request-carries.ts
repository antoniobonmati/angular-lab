import { Component, DestroyRef, EnvironmentInjector, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { addToken, forgetsToClone, send, Sent } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-what-every-request-carries',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './what-every-request-carries.html',
  styleUrls: ['../../lesson/lesson.css', './what-every-request-carries.css'],
})
export class WhatEveryRequestCarries {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly injector = inject(EnvironmentInjector);
  private destroyed = false;
  private round = 0;

  protected readonly forgets = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly sent = signal<readonly Sent[]>([]);
  protected readonly result = signal<{ guess: number; count: number; forgets: boolean } | null>(
    null,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setForgets(forgets: boolean): void {
    this.round++;
    this.forgets.set(forgets);
    this.guess.set(null);
    this.sent.set([]);
    this.result.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = ++this.round;
    const forgets = this.forgets();
    const sent = await send(this.injector, forgets ? forgetsToClone : addToken);
    if (this.destroyed || this.round !== round) return;
    this.sent.set(sent);
    const count = sent.filter((request) => request.token !== null).length;
    this.result.set({ guess, count, forgets });
  }

  protected readonly tokenCode = `export const addToken: HttpInterceptorFn = (
  request,
  next,
) => {
  if (request.context.get(PUBLIC)) {
    return next(request);
  }
  return next(
    request.clone({
      setHeaders: {
        Authorization: 'Bearer demo-token',
      },
    }),
  );
};`;

  protected readonly forgetsCode = `export const addToken: HttpInterceptorFn = (
  request,
  next,
) => {
  if (!request.context.get(PUBLIC)) {
    request.headers.set(
      'Authorization',
      'Bearer demo-token',
    );
  }
  return next(request);
};`;

  protected readonly sendCode = `// In app.config.ts
provideHttpClient(withInterceptors([addToken, writeDown]));

// Where the public request is made
this.http.get('/api/books/2', {
  context: new HttpContext().set(PUBLIC, true),
});`;

  // The "Now build it" solution: the source of echo.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly echoCode = `export const PUBLIC = new HttpContextToken(() => false);

export const addName: HttpInterceptorFn = (request, next) =>
  next(
    request.context.get(PUBLIC) ? request : request.clone({ setHeaders: { 'X-App': 'my-app' } }),
  );

/** Stands in for a server: it answers with the header it was sent. */
export const echo: HttpInterceptorFn = (request) =>
  of(new HttpResponse({ body: request.headers.get('X-App') ?? 'nothing' }));

export const echoProvider = provideHttpClient(withInterceptors([addName, echo]));

@Component({
  selector: 'app-echo',
  template: \`
    <button type="button" (click)="ask(false)">Ask</button>
    <button type="button" (click)="ask(true)">Ask in public</button>
    <p role="status">{{ got() }}</p>
  \`,
})
export class Echo {
  private readonly http = inject(HttpClient);
  readonly got = signal('');

  ask(isPublic: boolean): void {
    const context = new HttpContext().set(PUBLIC, isPublic);
    this.http
      .get<string>('/echo', { context })
      .subscribe((header) => this.got.set(\`The server got: \${header}\`));
  }
}`;
}
