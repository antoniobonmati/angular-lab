import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';

describe('httpResource', () => {
  it('asks after a tick, and has the answer once the app is stable', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const books = TestBed.runInInjectionContext(() => httpResource<string[]>(() => '/api/books'));

    TestBed.tick();
    TestBed.inject(HttpTestingController).expectOne('/api/books').flush(['Emma']);
    await TestBed.inject(ApplicationRef).whenStable();

    expect(books.value()).toEqual(['Emma']);
  });
});
