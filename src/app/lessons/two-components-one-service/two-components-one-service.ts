import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Basket } from './basket';
import { BasketCount } from './basket-count';
import { Shop } from './shop';

@Component({
  selector: 'app-two-components-one-service',
  imports: [BasketCount, BuildIt, CodeSample, Experiment, Shop],
  templateUrl: './two-components-one-service.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './two-components-one-service.css',
  ],
})
export class TwoComponentsOneService {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly basket = inject(Basket);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** The number the count showed after the demo's two presses. */
  protected readonly shown = signal<number | null>(null);

  // basket.ts, shop.ts and basket-count.ts, which the stage runs. The spec checks they are the
  // same.
  protected readonly basketCode = `import { computed, Service, signal } from '@angular/core';

@Service()
export class Basket {
  readonly fruits = signal<string[]>([]);
  readonly count = computed(() => this.fruits().length);

  add(fruit: string) {
    this.fruits.update((fruits) => [...fruits, fruit]);
  }
}`;

  protected readonly shopCode = `import { Component, inject } from '@angular/core';
import { Basket } from './basket';

@Component({
  selector: 'app-shop',
  template: \`
    <button (click)="basket.add('Apple')" type="button" class="btn">Add an apple</button>
    <button (click)="basket.add('Pear')" type="button" class="btn">Add a pear</button>
  \`,
})
export class Shop {
  protected readonly basket = inject(Basket);
}`;

  protected readonly countCode = `import { Component, inject } from '@angular/core';
import { Basket } from './basket';

@Component({
  selector: 'app-basket-count',
  template: '<p>In the basket: {{ basket.count() }}</p>',
})
export class BasketCount {
  protected readonly basket = inject(Basket);
}`;

  protected readonly pageCode = `<app-basket-count />
<app-shop />`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionService = `import { Service, signal } from '@angular/core';

@Service()
export class Favourites {
  readonly books = signal<string[]>([]);

  add(book: string) {
    this.books.update((books) => [...books, book]);
  }
}`;

  protected readonly solutionAdd = `import { Component, inject } from '@angular/core';
import { Favourites } from './favourites';

@Component({
  selector: 'app-add-book',
  template: '<button type="button" (click)="favourites.add(\\'Dune\\')">Add Dune</button>',
})
export class AddBook {
  protected readonly favourites = inject(Favourites);
}`;

  protected readonly solutionList = `import { Component, inject } from '@angular/core';
import { Favourites } from './favourites';

@Component({
  selector: 'app-book-list',
  template: \`
    <ul>
      @for (book of favourites.books(); track $index) {
        <li>{{ book }}</li>
      } @empty {
        <li>No books yet.</li>
      }
    </ul>
  \`,
})
export class BookList {
  protected readonly favourites = inject(Favourites);
}`;

  protected readonly solutionClass = `import { Component } from '@angular/core';
import { AddBook } from './add-book';
import { BookList } from './book-list';

@Component({
  selector: 'app-root',
  imports: [AddBook, BookList],
  templateUrl: './app.html',
})
export class App {}`;

  protected readonly solutionTemplate = `<app-add-book />
<app-book-list />`;

  constructor() {
    // The service outlives this lesson page, so a visitor who comes back starts fresh.
    this.basket.fruits.set([]);
    // Runs after Angular has drawn the new count.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const line = this.page().nativeElement.querySelector('app-basket-count p');
        const count = Number(line?.textContent?.replace(/\D/g, ''));
        this.shown.update((shown) => shown ?? count);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.page()
        .nativeElement.querySelectorAll('button')
        .forEach((button) => button.click());
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
