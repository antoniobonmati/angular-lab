// What the lesson says about failures, checked against the installed versions.
import {
  HttpClient,
  HttpInterceptorFn,
  httpResource,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  Component,
  effect,
  ErrorHandler,
  OnInit,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import type { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { config, defer, Observable, retry, throwError } from 'rxjs';

const wait = () => new Promise((resolve) => setTimeout(resolve));
const boom = () => throwError(() => new Error('boom'));

/** Collects what reaches Angular's ErrorHandler. */
function handled(...providers: (Provider | EnvironmentProviders)[]) {
  const errors: string[] = [];
  TestBed.configureTestingModule({
    rethrowApplicationErrors: false,
    providers: [
      {
        provide: ErrorHandler,
        useValue: { handleError: (error: Error) => errors.push(error.message) },
      },
      ...providers,
    ],
  });
  return errors;
}

describe('Handle every failure in one place: in depth', () => {
  it('retry runs the later stream again without calling the interceptor again', () => {
    let calls = 0;
    let subscriptions = 0;
    const later: HttpInterceptorFn = () => {
      calls++;
      return defer(() => {
        subscriptions++;
        return boom();
      }) as Observable<never>;
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([(request, next) => next(request).pipe(retry(2)), later]),
        ),
      ],
    });

    TestBed.inject(HttpClient)
      .get('/x')
      .subscribe({ error: () => undefined });

    expect([calls, subscriptions]).toEqual([1, 3]);
  });

  it('gives ErrorHandler what a hook, an effect and a listener throw', async () => {
    const errors = handled();
    @Component({ template: '<button (click)="fail()">Fail</button>' })
    class Page {
      constructor() {
        effect(() => {
          throw new Error('from an effect');
        });
      }
      fail() {
        throw new Error('from a click');
      }
    }
    const fixture = TestBed.createComponent(Page);
    await fixture.whenStable();

    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();

    @Component({ template: '' })
    class Broken implements OnInit {
      ngOnInit() {
        throw new Error('from a hook');
      }
    }
    await TestBed.createComponent(Broken).whenStable();

    expect(errors).toEqual(['from an effect', 'from a click', 'from a hook']);
  });

  it('gives it the window errors too, with the global listeners', () => {
    const errors = handled(provideBrowserGlobalErrorListeners());
    TestBed.inject(ErrorHandler);

    window.dispatchEvent(
      new ErrorEvent('error', { error: new Error('outside'), cancelable: true }),
    );

    expect(errors).toEqual(['outside']);
  });

  it('keeps a failed httpResource away from ErrorHandler', async () => {
    const errors = handled(
      provideHttpClient(withInterceptors([() => throwError(() => new Error('offline'))])),
    );
    const books = TestBed.runInInjectionContext(() => httpResource(() => '/x'));

    TestBed.tick();
    await wait();

    expect(books.status()).toBe('error');
    expect(books.error()?.message).toBe('offline');
    expect(errors).toEqual([]);
  });

  it('throws an error without a callback later, not at subscribe', async () => {
    const thrown: string[] = [];
    config.onUnhandledError = (error: Error) => thrown.push(error.message);

    boom().subscribe();
    expect(thrown).toEqual([]);
    await wait();

    expect(thrown).toEqual(['boom']);
    config.onUnhandledError = null;
  });
});
