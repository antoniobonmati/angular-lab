import { Component } from '@angular/core';

interface Book {
  title: string;
  pages: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly book: Book = { title: 'Emma', pages: 474 };
}
