import { Component } from '@angular/core';

interface Book {
  title: string;
  author?: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly books: Book[] = [
    { title: 'Emma', author: 'Jane Austen' },
    { title: 'Beowulf' },
  ];
}
