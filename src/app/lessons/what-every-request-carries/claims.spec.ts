// What the lesson says about interceptors, checked against the installed version.
import {
  HttpClient,
  HttpInterceptorFn,
  HttpResponse,
  provideHttpClient,
  withInterceptors,
  withRequestsMadeViaParent,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, map, of, tap } from 'rxjs';

let log: string[];

const note =
  (name: string): HttpInterceptorFn =>
  (request, next) => {
    log.push(`${name} request`);
    return next(request).pipe(tap(() => log.push(`${name} response`)));
  };

/** Answers instead of a server. */
const answer: HttpInterceptorFn = () => of(new HttpResponse({ body: 'ok' }));

const client = (...interceptors: HttpInterceptorFn[]) => {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors(interceptors))],
  });
  return TestBed.inject(HttpClient);
};

describe('What every request carries: in depth', () => {
  beforeEach(() => (log = []));

  it('passes the list in order, and the answer in reverse', async () => {
    const http = client(note('first'), note('second'), answer);

    await firstValueFrom(http.get('/x'));

    expect(log).toEqual(['first request', 'second request', 'second response', 'first response']);
  });

  it('sends nothing until a subscription, and once for each', () => {
    const http = client(note('one'), answer);
    const books = http.get('/x');
    expect(log).toEqual([]);

    books.subscribe();
    books.subscribe();

    expect(log.filter((line) => line === 'one request')).toHaveLength(2);
  });

  it('can inject at the top of the interceptor, not in a later operator', async () => {
    const errors: string[] = [];
    const late: HttpInterceptorFn = (request, next) => {
      inject(HttpClient);
      return next(request).pipe(
        map((event) => {
          try {
            inject(HttpClient);
          } catch (error) {
            errors.push((error as Error).message);
          }
          return event;
        }),
      );
    };
    const http = client(late, answer);

    await firstValueFrom(http.get('/x'));

    expect(errors[0]).toContain('NG0203');
  });

  it('skips the interceptors above, unless it asks through the parent', async () => {
    client(note('parent'), answer);
    const child = (...features: Parameters<typeof provideHttpClient>) =>
      createEnvironmentInjector(
        [provideHttpClient(...features)],
        TestBed.inject(EnvironmentInjector),
      ).get(HttpClient);

    await firstValueFrom(child(withInterceptors([note('alone'), answer])).get('/x'));
    expect(log).toEqual(['alone request', 'alone response']);

    log = [];
    await firstValueFrom(
      child(withRequestsMadeViaParent(), withInterceptors([note('child')])).get('/x'),
    );
    expect(log).toEqual(['child request', 'parent request', 'parent response', 'child response']);
  });

  it('adds the XSRF header to a changing request to its own origin only', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    document.cookie = 'XSRF-TOKEN=abc';
    const http = TestBed.inject(HttpClient);
    const server = TestBed.inject(HttpTestingController);
    const header = (url: string) => server.expectOne(url).request.headers.get('X-XSRF-TOKEN');

    http.post('/save', {}).subscribe();
    http.get('/read').subscribe();
    http.post('https://other.example/save', {}).subscribe();

    expect(header('/save')).toBe('abc');
    expect(header('/read')).toBeNull();
    expect(header('https://other.example/save')).toBeNull();
    document.cookie = 'XSRF-TOKEN=; max-age=0';
  });
});
