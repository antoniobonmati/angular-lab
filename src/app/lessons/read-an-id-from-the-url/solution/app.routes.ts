import { Routes } from '@angular/router';
import { BookList } from './book-list';
import { BookPage } from './book-page';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: BookPage },
];
