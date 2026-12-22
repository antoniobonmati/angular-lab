// The demo API: an interceptor that answers every request under /api/ inside the visitor's
// browser. The data lives in memory, so it starts again on reload. README.md says how to use it.
import { isPlatformServer } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import { map, timer } from 'rxjs';

export interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
  readonly read: boolean;
}

interface Answer {
  readonly status: number;
  readonly body?: unknown;
}

const NOT_FOUND: Answer = { status: 404 };

/** The server's side: the books, and what each method and address does with them. */
@Service()
export class DemoBooks {
  private books: readonly Book[] = [
    { id: 1, title: 'Frankenstein', author: 'Mary Shelley', read: true },
    { id: 2, title: 'Dracula', author: 'Bram Stoker', read: false },
    { id: 3, title: 'Emma', author: 'Jane Austen', read: false },
    { id: 4, title: 'The Time Machine', author: 'H. G. Wells', read: true },
  ];
  private lastId = 4;

  answer(method: string, { pathname, searchParams }: URL, body: unknown): Answer {
    if (pathname === '/api/books') {
      if (method === 'GET') return { status: 200, body: this.search(searchParams.get('q') ?? '') };
      if (method === 'POST') return this.save(++this.lastId, body, 201);
      return NOT_FOUND;
    }

    const id = Number(/^\/api\/books\/(\d+)$/.exec(pathname)?.[1]);
    const book = this.books.find((book) => book.id === id);
    if (!book) return NOT_FOUND;
    if (method === 'GET') return { status: 200, body: { ...book } };
    if (method === 'PUT') return this.save(id, body, 200);
    if (method === 'DELETE') {
      this.books = this.books.filter((book) => book.id !== id);
      return { status: 204, body: null };
    }
    return NOT_FOUND;
  }

  /** Copies, as a real server would send: the caller cannot change the data through them. */
  private search(text: string): Book[] {
    const wanted = text.toLowerCase();
    return this.books
      .filter(({ title, author }) => `${title}\n${author}`.toLowerCase().includes(wanted))
      .map((book) => ({ ...book }));
  }

  /** Adds the book, or replaces the one with this id. Invalid data changes nothing. */
  private save(id: number, body: unknown, status: number): Answer {
    const { title, author, read } = (body ?? {}) as Partial<Record<keyof Book, unknown>>;
    if (!isText(title) || !isText(author) || typeof read !== 'boolean') return { status: 400 };
    const saved: Book = { id, title, author, read };
    this.books = this.books.some((book) => book.id === id)
      ? this.books.map((book) => (book.id === id ? saved : book))
      : [...this.books, saved];
    return { status, body: { ...saved } };
  }
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}

/**
 * A request can ask for trouble on purpose: ?delay=800 answers after 800 ms, ?error=500 fails
 * with that status and changes nothing.
 */
export const demoApi: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api/')) return next(req);

  const books = inject(DemoBooks);
  const url = new URL(req.urlWithParams, 'http://demo.invalid');
  // Prerendering never waits: the build would stand still for every delay.
  const delay = isPlatformServer(inject(PLATFORM_ID)) ? 0 : Number(url.searchParams.get('delay'));
  const error = Number(url.searchParams.get('error'));

  // The work happens after the wait, so an unsubscribed request never changes the data.
  return timer(delay).pipe(
    map(() => {
      const { status, body } = error
        ? { status: error, body: undefined }
        : books.answer(req.method, url, req.body);
      if (status >= 400) throw new HttpErrorResponse({ status, url: req.urlWithParams });
      return new HttpResponse({ status, body, url: req.urlWithParams });
    }),
  );
};
