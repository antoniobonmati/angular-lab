import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { BookList } from './book-list';

describe('BookList', () => {
  let books: BookList;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    books = TestBed.inject(BookList);
    server = TestBed.inject(HttpTestingController);
  });

  // Fails the test if a request is still waiting.
  afterEach(() => server.verify());

  it('shows the books the server sends', () => {
    books.load();
    expect(books.titles()).toEqual([]);

    server.expectOne('/api/books').flush([{ title: 'Emma' }, { title: 'Dracula' }]);

    expect(books.titles()).toEqual(['Emma', 'Dracula']);
  });

  it('says so when the server fails', () => {
    books.load();

    server.expectOne('/api/books').flush(null, { status: 500, statusText: 'Server Error' });

    expect(books.error()).toBe('The books did not load. Try again.');
  });
});
