// Three requests through the demo's own interceptors. The last one notes what each request
// carries when it leaves for the server.
import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpInterceptorFn,
  provideHttpClient,
  withInterceptors,
  withRequestsMadeViaParent,
} from '@angular/common/http';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { forkJoin, lastValueFrom } from 'rxjs';

/** A request that needs no token says so here. It is never sent to the server. */
export const PUBLIC = new HttpContextToken(() => false);

export const addToken: HttpInterceptorFn = (request, next) =>
  next(
    request.context.get(PUBLIC)
      ? request
      : request.clone({ setHeaders: { Authorization: 'Bearer demo-token' } }),
  );

/** The mistake: `set` answers with new headers, and nobody keeps them. */
export const forgetsToClone: HttpInterceptorFn = (request, next) => {
  if (!request.context.get(PUBLIC)) request.headers.set('Authorization', 'Bearer demo-token');
  return next(request);
};

export interface Sent {
  readonly request: string;
  readonly token: string | null;
}

/** Sends the three requests, and answers with what each of them carried. */
export async function send(parent: EnvironmentInjector, interceptor: HttpInterceptorFn) {
  const sent: Sent[] = [];
  const writeDown: HttpInterceptorFn = (request, next) => {
    const note = request.context.get(PUBLIC) ? ' (public)' : '';
    sent.push({
      request: `${request.method} ${request.url}${note}`,
      token: request.headers.get('Authorization'),
    });
    return next(request);
  };
  const injector = createEnvironmentInjector(
    [provideHttpClient(withRequestsMadeViaParent(), withInterceptors([interceptor, writeDown]))],
    parent,
  );
  const http = injector.get(HttpClient);

  try {
    await lastValueFrom(
      forkJoin([
        http.get('/api/books'),
        // Saves what is already there, so the demo's data stays as it was.
        http.put('/api/books/1', { title: 'Frankenstein', author: 'Mary Shelley', read: true }),
        http.get('/api/books/2', { context: new HttpContext().set(PUBLIC, true) }),
      ]),
    );
  } finally {
    injector.destroy();
  }
  return sent;
}
