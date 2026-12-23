import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

@Service()
export class Quotes {
  private readonly http = inject(HttpClient);
  readonly quote = signal('');

  load(): void {
    this.http.get<{ text: string }>('/api/quote').subscribe({
      next: ({ text }) => this.quote.set(text),
      error: () => this.quote.set('No quote today.'),
    });
  }
}
