import { httpResource } from '@angular/common/http';
import { Component, signal } from '@angular/core';

interface Book {
  readonly id: number;
  readonly title: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly shelf = signal('fiction');
  protected readonly books = httpResource<Book[]>(() => `${this.shelf()}.json`, {
    defaultValue: [],
  });
}
