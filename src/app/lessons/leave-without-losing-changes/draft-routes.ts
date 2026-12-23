import { Routes } from '@angular/router';
import { DraftPage } from './draft-page';

export const draftRoutes: Routes = [
  {
    path: 'draft',
    component: DraftPage,
    canDeactivate: [(page: DraftPage) => page.canLeave()],
  },
];
