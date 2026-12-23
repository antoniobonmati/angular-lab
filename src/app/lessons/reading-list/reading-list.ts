import { HttpInterceptorFn, provideHttpClient, withInterceptors } from '@angular/common/http';
import { Component, inject, provideEnvironmentInitializer, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { demoApi } from '../../demo-api/demo-api';
import { DemoRouter } from '../../lesson/demo-router/demo-router';
import { ProjectApp } from '../../lesson/project/project-app';
import { ProjectIdeas } from '../../lesson/project/project-ideas';
import { ProjectNeeds } from '../../lesson/project/project-needs';
import { ProjectStep } from '../../lesson/project/project-step';
import { SOLUTIONS } from './code';
import { SolutionFiles } from './solution-files';
// The finished app is the solution of the last step.
import { routes } from './solution/step-9/app.routes';

/** How the practice server behaves for the app that is started next. */
type Server = 'books' | 'none' | 'failing';

@Component({
  selector: 'app-reading-list',
  imports: [
    DemoRouter,
    ProjectApp,
    ProjectIdeas,
    ProjectNeeds,
    ProjectStep,
    RouterLink,
    SolutionFiles,
  ],
  templateUrl: './reading-list.html',
  styleUrl: './reading-list.css',
})
export class ReadingList {
  protected readonly solutions = SOLUTIONS;
  protected readonly routes = routes;
  /** A new number starts the app again. */
  protected readonly start = signal(1);
  /** The finished app's own router, once it has started. */
  protected readonly router = signal<Router | null>(null);
  private server: Server = 'books';
  private failures = 0;

  // The one difference from the visitor's app: there is no public/books.json here, so the
  // request for it goes to the practice server in the browser.
  private readonly fromThePracticeServer: HttpInterceptorFn = (request, next) => {
    if (request.url !== 'books.json') return next(request);
    const none = this.server === 'none' ? '&q=no-such-book' : '';
    const error = this.failures-- > 0 ? '&error=500' : '';
    return next(request.clone({ url: `/api/books?delay=800${none}${error}` }));
  };

  protected readonly providers = [
    provideHttpClient(withInterceptors([this.fromThePracticeServer, demoApi])),
    provideEnvironmentInitializer(() => this.router.set(inject(Router))),
  ];

  protected restart(server: Server): void {
    this.server = server;
    // It fails once, so that "Load again" has something to succeed with.
    this.failures = server === 'failing' ? 1 : 0;
    this.start.update((start) => start + 1);
  }

  protected openWrongAddress(): void {
    void this.router()!.navigateByUrl('/shelves');
  }
}
