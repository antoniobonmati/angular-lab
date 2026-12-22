import { Route, Routes } from '@angular/router';

const notFound: Route = {
  title: 'Page not found · Angular Lab',
  loadComponent: () => import('./not-found-page').then((m) => m.NotFoundPage),
};

export const routes: Routes = [
  {
    path: '',
    title: 'Angular Lab',
    loadComponent: () => import('./home/home-page').then((m) => m.HomePage),
  },
  // "404" gets prerendered to a file that a static host can serve for unknown URLs.
  { ...notFound, path: '404' },
  { ...notFound, path: '**' },
];
