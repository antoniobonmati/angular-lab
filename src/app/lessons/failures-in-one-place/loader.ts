import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject, Service, signal } from '@angular/core';
import { catchError, defer, Observable, of, retry, throwError, timer } from 'rxjs';

@Service()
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
  template: `
    <button type="button" (click)="load()">Load</button>
    <button type="button" (click)="save()">Save</button>
    <p role="status">{{ answer() }}</p>
    <p>Requests: {{ server.requests() }}</p>
    <p role="alert">{{ failures.last() }}</p>
  `,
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
}
