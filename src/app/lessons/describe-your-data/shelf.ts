import { Component } from '@angular/core';

interface Book {
  title: string;
  pages: number;
}

@Component({
  selector: 'app-shelf',
  template: '<p>{{ book.title }}: {{ book.pages }} pages</p>',
})
export class Shelf {
  readonly book: Book = {
    title: 'Emma',
    pages: -5,
  };
}
