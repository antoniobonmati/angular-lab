// A book that binds two ways to the page of its pager, and listens to it.
import { Component, model, signal } from '@angular/core';

@Component({
  selector: 'app-pager',
  template: `
    <p>
      Pager: page <output>{{ page() }}</output>
    </p>
    <button type="button" class="btn next" (click)="next()">Next</button>
    <button type="button" class="btn five" (click)="goTo(5)">Go to 5</button>
  `,
  styleUrl: './box.css',
})
export class Pager {
  readonly page = model(1);

  protected next(): void {
    this.page.update((page) => page + 1);
  }

  protected goTo(page: number): void {
    this.page.set(page);
  }
}

@Component({
  selector: 'app-book',
  imports: [Pager],
  template: `
    <p>
      Book: page <output>{{ page() }}</output>
    </p>
    <button type="button" class="btn jump" (click)="page.set(5)">Jump to 5</button>
    <app-pager [(page)]="page" (pageChange)="hear()" />
    <p>
      Times <code>(pageChange)</code> fired: <output class="heard">{{ heard() }}</output>
    </p>
  `,
  styleUrl: './box.css',
})
export class Book {
  protected readonly page = signal(1);
  protected readonly heard = signal(0);

  protected hear(): void {
    this.heard.update((heard) => heard + 1);
  }
}
