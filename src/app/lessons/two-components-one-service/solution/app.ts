import { Component } from '@angular/core';
import { AddBook } from './add-book';
import { BookList } from './book-list';

@Component({
  selector: 'app-root',
  imports: [AddBook, BookList],
  templateUrl: './app.html',
})
export class App {}
