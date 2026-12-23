import { Component } from '@angular/core';
import { BookList } from './book-list';

@Component({
  selector: 'app-root',
  imports: [BookList],
  template: '<app-book-list />',
})
export class App {}
