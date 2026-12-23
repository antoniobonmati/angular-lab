import { Routes } from '@angular/router';
import { Books, Home, NotFound } from './pages';

export const routes: Routes = [
  { path: '**', component: NotFound },
  { path: '', component: Home },
  { path: 'books', component: Books },
];
