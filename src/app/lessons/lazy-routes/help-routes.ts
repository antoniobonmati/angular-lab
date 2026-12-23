import { Component } from '@angular/core';
import { Routes } from '@angular/router';

@Component({
  selector: 'app-start-page',
  template: '<h1>Start</h1>',
})
export class StartPage {}

export const helpRoutes: Routes = [
  { path: '', component: StartPage },
  { path: 'help', loadComponent: () => import('./help-page') },
];
