import { Routes } from '@angular/router';
import { organisersOnly } from './organiser';
import { PlannerStore } from './planner-store';

export const routes: Routes = [
  {
    path: '',
    // One store for every page under here.
    providers: [PlannerStore],
    children: [
      { path: '', redirectTo: 'days/1', pathMatch: 'full' },
      { path: 'days/:day', loadComponent: () => import('./day-page').then((m) => m.DayPage) },
      { path: 'plan', loadComponent: () => import('./plan-page').then((m) => m.PlanPage) },
    ],
  },
  {
    path: 'organiser',
    canMatch: [organisersOnly],
    loadChildren: () => import('./organiser.routes').then((m) => m.organiserRoutes),
  },
  {
    path: 'organisers-only',
    loadComponent: () => import('./closed-page').then((m) => m.ClosedPage),
  },
];
