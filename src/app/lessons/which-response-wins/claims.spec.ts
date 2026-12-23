// What the lesson says about resources, checked against the installed version.
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { resource, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { httpResource } from '@angular/common/http';

const wait = () => new Promise((resolve) => setTimeout(resolve));

/** A resource whose answers the test gives when it wants. */
function manual() {
  const asked: number[] = [];
  const stopped: AbortSignal[] = [];
  const answers: ((value: string) => void)[] = [];
  const fails: ((error: Error) => void)[] = [];
  const id = signal<number | undefined>(1);
  const book = TestBed.runInInjectionContext(() =>
    resource({
      params: () => id(),
      // Does not listen to abortSignal: the work goes on.
      loader: ({ params, abortSignal }) => {
        asked.push(params);
        stopped.push(abortSignal);
        return new Promise<string>((resolve, reject) => {
          answers.push(resolve);
          fails.push(reject);
        });
      },
    }),
  );
  const answer = async (index: number, value: string) => {
    answers[index](value);
    await wait();
  };
  return { id, book, asked, stopped, fails, answer };
}

describe('Which response wins the race: in depth', () => {
  it('ignores an old answer even when the work was not stopped', async () => {
    const { id, book, stopped, answer } = manual();
    TestBed.tick();
    id.set(2);
    TestBed.tick();
    expect(stopped[0].aborted).toBe(true);

    await answer(1, 'second');
    await answer(0, 'first');

    expect(book.value()).toBe('second');
  });

  it('drops the value for new parameters, and keeps it on reload()', async () => {
    const { id, book, answer } = manual();
    TestBed.tick();
    await answer(0, 'first');

    book.reload();
    TestBed.tick();
    expect([book.status(), book.value()]).toEqual(['reloading', 'first']);

    id.set(2);
    TestBed.tick();
    expect([book.status(), book.value()]).toEqual(['loading', undefined]);
  });

  it('throws from value() after a failure, and hasValue() is false', async () => {
    const { book, fails } = manual();
    TestBed.tick();

    fails[0](new Error('offline'));
    await wait();

    expect(book.status()).toBe('error');
    expect(book.hasValue()).toBe(false);
    expect(book.error()?.message).toBe('offline');
    expect(() => book.value()).toThrow();
  });

  it('cancels the request in progress when the value is set', async () => {
    const { book, stopped, answer } = manual();
    TestBed.tick();

    book.set('mine');
    await answer(0, 'late');

    expect(stopped[0].aborted).toBe(true);
    expect([book.status(), book.value()]).toEqual(['local', 'mine']);
  });

  it('asks once for changes made in one go, and not at all for undefined', () => {
    const { id, book, asked } = manual();
    id.set(2);
    id.set(3);
    TestBed.tick();
    expect(asked).toEqual([3]);

    id.set(undefined);
    TestBed.tick();
    expect(book.status()).toBe('idle');
    expect(asked).toEqual([3]);
  });

  it('cancels the HTTP request of an httpResource when its request changes', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([])), provideHttpClientTesting()],
    });
    const id = signal(1);
    TestBed.runInInjectionContext(() => httpResource(() => `/books/${id()}`));
    const http = TestBed.inject(HttpTestingController);
    TestBed.tick();
    const first = http.expectOne('/books/1');

    id.set(2);
    TestBed.tick();

    expect(first.cancelled).toBe(true);
    expect(http.expectOne('/books/2').cancelled).toBe(false);
  });
});
