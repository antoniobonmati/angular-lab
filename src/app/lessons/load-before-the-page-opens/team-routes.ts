import { provideRouter, Routes, withComponentInputBinding } from '@angular/router';
import { TeamPage, teamResolver } from './team-page';

export const teamRoutes: Routes = [
  { path: 'team', component: TeamPage, resolve: { team: teamResolver } },
];

// In app.config.ts, add this to providers.
export const teamRouter = provideRouter(teamRoutes, withComponentInputBinding());
