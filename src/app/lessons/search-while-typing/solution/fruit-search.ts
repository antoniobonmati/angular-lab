import { Component, inject, linkedSignal, resource, Service, signal } from '@angular/core';

// Stands for your server: it answers after half a second.
@Service()
export class FruitServer {
  async find(words: string): Promise<string[]> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const all = ['Apple', 'Apricot', 'Banana', 'Cherry'];
    return all.filter((fruit) => fruit.toLowerCase().includes(words.toLowerCase()));
  }
}

@Component({
  selector: 'app-fruit-search',
  template: `
    <label for="fruit">Search fruit</label>
    <input #box id="fruit" type="search" (input)="words.set(box.value.trim())" />
    <p role="status">
      @if (found.isLoading()) {
        Searching…
      } @else if (words() && !results().length) {
        Nothing matches.
      }
    </p>
    <ul>
      @for (fruit of results(); track fruit) {
        <li>{{ fruit }}</li>
      }
    </ul>
  `,
})
export class FruitSearch {
  private readonly server = inject(FruitServer);
  protected readonly words = signal('');
  protected readonly found = resource({
    params: () => this.words() || undefined,
    loader: ({ params }) => this.server.find(params),
  });
  protected readonly results = linkedSignal<{ loading: boolean; found: string[] }, string[]>({
    source: () => ({
      loading: this.found.status() === 'loading',
      found: this.found.hasValue() ? this.found.value() : [],
    }),
    computation: ({ loading, found }, previous) => (loading ? (previous?.value ?? []) : found),
  });
}
