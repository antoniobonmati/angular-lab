import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { LoadLog } from './demo';

export const adminRoutes: Routes = [
  {
    path: '',
    loadComponent: () => {
      inject(LoadLog).add('loadComponent');
      return import('./admin-page').then((m) => m.AdminPage);
    },
  },
];
