// What the lesson says about server rendering, checked against the installed version.
import { HttpBackend, HttpClient, HttpResponse, provideHttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { provideClientHydration } from '@angular/platform-browser';
import { of } from 'rxjs';
import { renderOnServer } from './render-server';

describe('HTML before JavaScript: claims', () => {
  it('puts the answer to a GET made on the server inside the HTML', async () => {
    @Component({ selector: 'app-books', template: '{{ book()?.title }}' })
    class Books {
      readonly book = toSignal(inject(HttpClient).get<{ title: string }>('http://shop/book'));
    }

    const html = await renderOnServer(Books, [
      provideClientHydration(),
      provideHttpClient(),
      // Stands in for the server that has the data.
      {
        provide: HttpBackend,
        useValue: { handle: () => of(new HttpResponse({ body: { title: 'Kept for later' } })) },
      },
    ]);

    const state = new DOMParser().parseFromString(html, 'text/html').getElementById('ng-state');
    expect(state?.textContent).toContain('"title":"Kept for later"');
  });

  it('marks the page so the browser knows a server made it', async () => {
    @Component({ selector: 'app-plain', template: '{{ text() }}' })
    class Plain {
      readonly text = signal('plain');
    }

    const html = await renderOnServer(Plain);

    expect(html).toContain('ng-server-context');
    expect(html).toContain('>plain</app-plain>');
  });
});
