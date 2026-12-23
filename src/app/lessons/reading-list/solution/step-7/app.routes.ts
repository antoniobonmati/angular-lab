import { Routes } from '@angular/router';
import { BookList } from './book-list';
import { BookPage } from './book-page';
import { NotFound } from './not-found';

export const routes: Routes = [
  { path: '', component: BookList },
  { path: 'books/:id', component: BookPage },
  { path: '**', component: NotFound },
];
