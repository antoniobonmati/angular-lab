import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, Injector, PLATFORM_ID, Provider, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { appConfig } from '../app.config';
import { Book } from './demo-api';

/** The app's own providers, with a backend that records whatever would leave the browser. */
function setUp(extra: Provider[] = []) {
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, provideHttpClientTesting(), ...extra],
  });
  const http = TestBed.inject(HttpClient);
  const network = TestBed.inject(HttpTestingController);
  const get = <T>(url: string) => firstValueFrom(http.get<T>(url));
  const books = (url = '/api/books') => get<Book[]>(url);
  const titles = async (url?: string) => (await books(url)).map((book) => book.title);
  /** The status a request fails with. */
  const status = (request: Observable<unknown>) =>
    firstValueFrom(request).then(
      () => 'succeeded',
      (error: HttpErrorResponse) => error.status,
    );
  return { http, network, get, books, titles, status };
}

const FIRST: Book = { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: true };
const TITLES = ['Frankenstein', 'Dracula', 'Emma', 'The Time Machine'];
const NEW = { title: 'Kindred', author: 'Octavia E. Butler', read: false };

describe('Demo API', () => {
  afterEach(() => vi.useRealTimers());

  it('lists the books, without anything leaving the browser', async () => {
    const api = setUp();

    const books = await api.books();

    expect(books.map((book) => book.title)).toEqual(TITLES);
    expect(books[0]).toEqual(FIRST);
    api.network.verify();
  });

  it('searches titles and authors, whatever the case', async () => {
    const api = setUp();

    expect(await api.titles('/api/books?q=dRaC')).toEqual(['Dracula']);
    expect(await api.titles('/api/books?q=austen')).toEqual(['Emma']);
    expect(await api.titles('/api/books?q=zzz')).toEqual([]);
    expect(await api.titles('/api/books?q=')).toEqual(TITLES);
    const found = await firstValueFrom(
      api.http.get<Book[]>('/api/books', { params: { q: 'time machine' } }),
    );
    expect(found.map((book) => book.title)).toEqual(['The Time Machine']);
  });

  it('reads one book', async () => {
    const api = setUp();

    expect(await api.get('/api/books/1')).toEqual(FIRST);
  });

  it('adds a book with a new id', async () => {
    const api = setUp();

    const added = await firstValueFrom(api.http.post<Book>('/api/books', { ...NEW, id: 1 }));

    expect(added).toEqual({ ...NEW, id: 5 });
    expect(await api.get('/api/books/5')).toEqual(added);
    expect(await api.titles()).toEqual([...TITLES, 'Kindred']);
  });

  it('changes a book and keeps its id', async () => {
    const api = setUp();

    const changed = await firstValueFrom(api.http.put<Book>('/api/books/1', { ...NEW, id: 9 }));

    expect(changed).toEqual({ ...NEW, id: 1 });
    expect(await api.get('/api/books/1')).toEqual(changed);
    expect((await api.books()).length).toBe(4);
  });

  it('deletes a book, and never gives its id to another', async () => {
    const api = setUp();
    await firstValueFrom(api.http.post('/api/books', NEW));

    expect(await firstValueFrom(api.http.delete('/api/books/5'))).toBeNull();

    expect(await api.titles()).toEqual(TITLES);
    expect(await api.status(api.http.get('/api/books/5'))).toBe(404);
    const next = await firstValueFrom(api.http.post<Book>('/api/books', NEW));
    expect(next.id).toBe(6);
  });

  it('gives 404 for an unknown id or address, and changes nothing', async () => {
    const api = setUp();
    const before = await api.books();
    const http = api.http;

    for (const request of [
      http.get('/api/books/99'),
      http.put('/api/books/99', NEW),
      http.delete('/api/books/99'),
      http.get('/api/books/abc'),
      http.get('/api/books/1/pages'),
      http.get('/api/films'),
      http.delete('/api/books'),
      http.post('/api/books/1', NEW),
    ]) {
      expect(await api.status(request)).toBe(404);
    }

    expect(await api.books()).toEqual(before);
    api.network.verify();
  });

  it('gives 400 for invalid data, and leaves the data unchanged', async () => {
    const api = setUp();
    const before = await api.books();

    for (const body of [
      null,
      'Kindred',
      {},
      { ...NEW, title: '  ' },
      { ...NEW, title: 7 },
      { ...NEW, author: '' },
      { title: 'Kindred', read: false },
      { ...NEW, read: 'yes' },
    ]) {
      expect(await api.status(api.http.post('/api/books', body))).toBe(400);
      expect(await api.status(api.http.put('/api/books/1', body))).toBe(400);
    }

    expect(await api.books()).toEqual(before);
  });

  it('hands out copies: changing an answer does not change the data', async () => {
    const api = setUp();
    const [first] = await api.books();

    (first as { title: string }).title = 'Scribbled over';
    ((await api.get('/api/books/1')) as { title: string }).title = 'Scribbled over';

    expect(await api.get('/api/books/1')).toEqual(FIRST);
  });

  it('starts again for a new visit', async () => {
    const api = setUp();
    await firstValueFrom(api.http.delete('/api/books/1'));

    TestBed.resetTestingModule();

    expect(await setUp().titles()).toEqual(TITLES);
    expect(localStorage.length).toBe(0);
  });

  it('passes every other request through unchanged', () => {
    const api = setUp();
    const addresses = ['/apis/books', 'api/books', '/assets/api/books', 'https://x.test/api/books'];

    for (const url of addresses) {
      api.http.post(`${url}?delay=5000&error=500`, NEW).subscribe();
      const { request } = api.network.expectOne(`${url}?delay=5000&error=500`);
      expect(request.body).toBe(NEW);
      expect(request.headers.keys()).toEqual([]);
    }
  });

  it('answers after the delay a request asks for', async () => {
    vi.useFakeTimers();
    const api = setUp();
    let books: Book[] | undefined;
    api.http.get<Book[]>('/api/books?delay=1000').subscribe((value) => (books = value));

    await vi.advanceTimersByTimeAsync(999);
    expect(books).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(books?.length).toBe(4);
  });

  it('fails with the status a request asks for, and changes nothing', async () => {
    const api = setUp();

    expect(await api.status(api.http.get('/api/books?error=503'))).toBe(503);
    expect(await api.status(api.http.post('/api/books?error=500', NEW))).toBe(500);
    expect(await api.status(api.http.delete('/api/books/1', { params: { error: 401 } }))).toBe(401);

    expect(await api.titles()).toEqual(TITLES);
  });

  it('waits before it fails', async () => {
    vi.useFakeTimers();
    const api = setUp();
    let status: number | undefined;
    api.http
      .get('/api/books', { params: { delay: 500, error: 500 } })
      .subscribe({ error: (error: HttpErrorResponse) => (status = error.status) });

    await vi.advanceTimersByTimeAsync(499);
    expect(status).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1);
    expect(status).toBe(500);
  });

  it('never changes data for a request that was cancelled', async () => {
    vi.useFakeTimers();
    const api = setUp();
    const requests = [
      api.http.post('/api/books?delay=1000', NEW),
      api.http.put('/api/books/1?delay=1000', NEW),
      api.http.delete('/api/books/2?delay=1000'),
      // Even without a delay the work happens later, never while subscribing.
      api.http.delete('/api/books/3'),
    ];

    for (const request of requests) request.subscribe().unsubscribe();
    await vi.advanceTimersByTimeAsync(2000);
    vi.useRealTimers();

    expect(await api.titles()).toEqual(TITLES);
  });

  it('does not wait while prerendering', async () => {
    vi.useFakeTimers();
    const api = setUp([{ provide: PLATFORM_ID, useValue: 'server' }]);
    let books: Book[] | undefined;
    api.http.get<Book[]>('/api/books?delay=60000').subscribe((value) => (books = value));

    await vi.advanceTimersByTimeAsync(0);

    expect(books?.length).toBe(4);
  });

  it('works through httpResource: loading, search, errors and cancelling', async () => {
    vi.useFakeTimers();
    const api = setUp();
    const injector = TestBed.inject(Injector);
    const url = signal('/api/books?delay=100');
    const books = httpResource<Book[]>(() => url(), { injector });
    const tick = async (ms: number) => {
      TestBed.inject(ApplicationRef).tick();
      await vi.advanceTimersByTimeAsync(ms);
    };

    await tick(0);
    expect(books.status()).toBe('loading');
    await tick(100);
    expect(books.value()?.length).toBe(4);

    url.set('/api/books?q=emma');
    await tick(0);
    expect(books.value()?.map((book) => book.title)).toEqual(['Emma']);

    url.set('/api/books?error=500');
    await tick(0);
    expect(books.status()).toBe('error');
    expect(books.statusCode()).toBe(500);

    // A new address cancels the request in flight, so only the last one answers.
    url.set('/api/books/1?delay=1000');
    await tick(10);
    url.set('/api/books/2');
    await tick(2000);
    expect((books.value() as unknown as Book).title).toBe('Dracula');
    api.network.verify();
  });
});
