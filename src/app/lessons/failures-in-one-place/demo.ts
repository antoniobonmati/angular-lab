// Three requests that fail, through one interceptor of the demo's own that handles them all.
import {
  HttpClient,
  HttpErrorResponse,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
  withRequestsMadeViaParent,
} from '@angular/common/http';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { catchError, defer, forkJoin, lastValueFrom, of, retry, throwError, timer } from 'rxjs';

/** Which failures are worth another try. */
export type Again = (method: string, status: number) => boolean;

export const readsOnly: Again = (method, status) => method === 'GET' && status >= 500;
export const everything: Again = () => true;

export function handleFailures(again: Again, report: (line: string) => void): HttpInterceptorFn {
  return (request, next) =>
    next(request).pipe(
      // Twice more, 200 ms apart.
      retry({
        count: 2,
        delay: (error: HttpErrorResponse) =>
          again(request.method, error.status) ? timer(200) : throwError(() => error),
      }),
      catchError((error: HttpErrorResponse) => {
        const [path] = request.url.split('?');
        report(`${request.method} ${path} failed with ${error.status}`);
        return throwError(() => error);
      }),
    );
}

/** Sends the three requests, and waits until each of them has given up. */
export async function send(
  parent: EnvironmentInjector,
  again: Again,
  on: { arrived: () => void; failed: (line: string) => void },
): Promise<void> {
  // After handleFailures: every try passes here on its way to the server.
  const count: HttpInterceptorFn = (request, next) =>
    defer(() => {
      on.arrived();
      return next(request);
    });
  const injector = createEnvironmentInjector(
    [
      provideHttpClient(
        withRequestsMadeViaParent(),
        withInterceptors([handleFailures(again, on.failed), count]),
      ),
    ],
    parent,
  );
  const http = injector.get(HttpClient);
  // The interceptor has already said what went wrong: there is nothing left to do here.
  const ignore = catchError(() => of(null));

  try {
    await lastValueFrom(
      forkJoin([
        http.get('/api/books?error=500').pipe(ignore),
        http.get('/api/books/99').pipe(ignore),
        http.post('/api/books?error=500', {}).pipe(ignore),
      ]),
    );
  } finally {
    injector.destroy();
  }
}
