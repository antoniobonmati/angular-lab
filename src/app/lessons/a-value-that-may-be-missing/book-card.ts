import { Component } from '@angular/core';

interface Book {
  title: string;
  subtitle?: string;
}

@Component({
  selector: 'app-book-card',
  template: `
    <p>Title: {{ book.title }}</p>
    <p>Subtitle: {{ book.subtitle }}</p>
  `,
})
export class BookCard {
  readonly book: Book = { title: 'Emma' };
}
