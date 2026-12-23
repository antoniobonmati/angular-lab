import { Routes } from '@angular/router';
import { OrganiserPage } from './organiser-page';
import { TalkEditor } from './talk-editor';

export const organiserRoutes: Routes = [
  { path: '', component: OrganiserPage },
  { path: 'talks/:id', component: TalkEditor },
];
