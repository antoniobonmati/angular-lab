import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { afterNextRender, Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoRouter } from '../../lesson/demo-router/demo-router';
import { ProjectApp } from '../../lesson/project/project-app';
import { ProjectIdeas } from '../../lesson/project/project-ideas';
import { ProjectNeeds } from '../../lesson/project/project-needs';
import { ProjectStep } from '../../lesson/project/project-step';
import { SOLUTIONS } from './code';
import { SolutionFiles } from './solution-files';
// The finished app is the solution of the last step.
import { routes } from './solution/step-9/app.routes';
import { practiceServer } from './solution/step-9/practice-server';

@Component({
  selector: 'app-team-task-board',
  imports: [
    DemoRouter,
    ProjectApp,
    ProjectIdeas,
    ProjectNeeds,
    ProjectStep,
    RouterLink,
    SolutionFiles,
  ],
  templateUrl: './team-task-board.html',
  styleUrl: './team-task-board.css',
})
export class TeamTaskBoard {
  protected readonly solutions = SOLUTIONS;
  protected readonly routes = routes;
  /** Set once the page runs in a browser. */
  protected readonly ready = signal(false);
  private refuses = false;

  // The one difference from the visitor's app: the box above the app, not a line in the file,
  // says whether the practice server refuses changes.
  protected readonly providers = [
    provideHttpClient(withInterceptors([practiceServer(() => this.refuses)])),
  ];

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  protected setRefuses(refuses: boolean): void {
    this.refuses = refuses;
  }
}
