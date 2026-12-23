import {
  HttpClient,
  HttpContext,
  HttpContextToken,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { of } from 'rxjs';

export const PUBLIC = new HttpContextToken(() => false);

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
  template: `
    <button type="button" (click)="ask(false)">Ask</button>
    <button type="button" (click)="ask(true)">Ask in public</button>
    <p role="status">{{ got() }}</p>
  `,
})
export class Echo {
  private readonly http = inject(HttpClient);
  readonly got = signal('');

  ask(isPublic: boolean): void {
    const context = new HttpContext().set(PUBLIC, isPublic);
    this.http
      .get<string>('/echo', { context })
      .subscribe((header) => this.got.set(`The server got: ${header}`));
  }
}
