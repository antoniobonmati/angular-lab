import { Routes } from '@angular/router';
import { BookList } from './book-list';
import { BookPage as NumberPage } from './book-page-number';
import { BookPage as TextPage } from './book-page-text';

export const textRoutes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: TextPage },
];

export const numberRoutes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: NumberPage },
];
