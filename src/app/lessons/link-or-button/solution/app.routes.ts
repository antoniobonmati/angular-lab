import { Routes } from '@angular/router';
import { Books } from './books';
import { Home } from './home';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'books', component: Books },
];
