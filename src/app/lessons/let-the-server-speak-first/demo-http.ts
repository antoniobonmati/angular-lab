// A server for one demo of asking: Angular's HttpClient sends the requests, and it counts and
// answers them inside the page.
import {
  HttpClient,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { createEnvironmentInjector, EnvironmentInjector, signal } from '@angular/core';
import { of } from 'rxjs';

export function demoHttpServer(parent: EnvironmentInjector, answer: (url: string) => unknown) {
  const requests = signal(0);
  const serve: HttpInterceptorFn = (request) => {
    requests.update((count) => count + 1);
    return of(new HttpResponse({ status: 200, body: answer(request.url) }));
  };
  const injector = createEnvironmentInjector(
    [provideHttpClient(withInterceptors([serve]))],
    parent,
  );
  return {
    http: injector.get(HttpClient),
    requests: requests.asReadonly(),
    close: () => injector.destroy(),
  };
}
