// The demo's book shop, with the topic kept in a signal and with it in the URL.
import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink, Routes } from '@angular/router';

const BOOKS = [
  { id: 1, title: 'Bread at Home', topic: 'cooking' },
  { id: 2, title: 'Soup for Two', topic: 'cooking' },
  { id: 3, title: 'Old Rome', topic: 'history' },
  { id: 4, title: 'The Silk Road', topic: 'history' },
  { id: 5, title: 'The Night Sky', topic: 'science' },
];
const TOPICS = ['all', 'cooking', 'history', 'science'];

const inTopic = (topic: string | undefined) =>
  !topic || topic === 'all' ? BOOKS : BOOKS.filter((book) => book.topic === topic);

const VIEW = `
  <div class="choices" role="group" aria-label="Topic">
    @for (name of topics; track name) {
      <button
        type="button"
        class="btn choice"
        [attr.data-topic]="name"
        [attr.aria-pressed]="name === (topic() ?? 'all')"
        (click)="choose(name)"
      >
        {{ name }}
      </button>
    }
  </div>
  <ul class="books">
    @for (book of shown(); track book.id) {
      <li>
        <button
          type="button"
          class="link"
          [attr.data-book]="book.id"
          [routerLink]="['/books', book.id]"
        >
          {{ book.title }}
        </button>
      </li>
    }
  </ul>
`;

@Component({
  selector: 'app-shop-with-signal',
  imports: [RouterLink],
  template: VIEW,
  styleUrl: './demo-page.css',
})
class ShopWithSignal {
  protected readonly topics = TOPICS;
  readonly topic = signal('all');
  readonly shown = computed(() => inTopic(this.topic()));

  choose(topic: string): void {
    this.topic.set(topic);
  }
}

@Component({
  selector: 'app-shop-with-url',
  imports: [RouterLink],
  template: VIEW,
  styleUrl: './demo-page.css',
})
class ShopWithUrl {
  private readonly router = inject(Router);
  protected readonly topics = TOPICS;
  readonly topic = input<string>();
  readonly shown = computed(() => inTopic(this.topic()));

  choose(topic: string): void {
    void this.router.navigate([], {
      queryParams: { topic: topic === 'all' ? null : topic },
      replaceUrl: true,
    });
  }
}

@Component({
  selector: 'app-book-page',
  template: `
    <p>
      <b>{{ title() }}</b>
    </p>
    <p>One book. Press ← above to go back.</p>
  `,
  styleUrl: './demo-page.css',
})
class BookPage {
  readonly id = input.required<string>();
  protected readonly title = computed(
    () => BOOKS.find((book) => book.id === Number(this.id()))?.title,
  );
}

const BOOK: Routes = [{ path: 'books/:id', component: BookPage }];
export const SIGNAL_ROUTES: Routes = [{ path: '', component: ShopWithSignal }, ...BOOK];
export const URL_ROUTES: Routes = [{ path: '', component: ShopWithUrl }, ...BOOK];
