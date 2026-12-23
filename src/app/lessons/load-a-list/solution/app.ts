import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly books = httpResource<Book[]>(() => 'books.json', {
    defaultValue: [],
  });
}
