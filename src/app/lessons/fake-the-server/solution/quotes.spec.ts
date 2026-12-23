import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Quotes } from './quotes';

describe('Quotes', () => {
  let quotes: Quotes;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    quotes = TestBed.inject(Quotes);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  it('keeps the quote the server sends', () => {
    quotes.load();

    server.expectOne('/api/quote').flush({ text: 'Less is more.' });

    expect(quotes.quote()).toBe('Less is more.');
  });

  it('says so when the server fails', () => {
    quotes.load();

    server.expectOne('/api/quote').flush(null, { status: 500, statusText: 'Server Error' });

    expect(quotes.quote()).toBe('No quote today.');
  });
});
