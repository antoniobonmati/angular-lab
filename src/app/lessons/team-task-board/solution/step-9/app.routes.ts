import { Routes } from '@angular/router';
import { BoardPage } from './board/board-page';
import type { TaskFormPage } from './task-form/task-form-page';

// The form is loaded when somebody first opens it.
const taskForm = () => import('./task-form/task-form-page').then((m) => m.TaskFormPage);
const askBeforeLeaving = (page: TaskFormPage) => page.canLeave();

export const routes: Routes = [
  { path: '', component: BoardPage },
  { path: 'tasks/new', loadComponent: taskForm, canDeactivate: [askBeforeLeaving] },
  { path: 'tasks/:id', loadComponent: taskForm, canDeactivate: [askBeforeLeaving] },
];
