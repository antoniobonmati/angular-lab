import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  provideEnvironmentInitializer,
  signal,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { DemoApp } from '../../lesson/demo-router/demo-app';
import { ProjectApp } from '../../lesson/project/project-app';
import { ProjectIdeas } from '../../lesson/project/project-ideas';
import { ProjectNeeds } from '../../lesson/project/project-needs';
import { ProjectStep } from '../../lesson/project/project-step';
import { SOLUTIONS } from './code';
import { SolutionFiles } from './solution-files';
// The finished app is the solution of the last step.
import { App } from './solution/step-9/app';
import { appConfig } from './solution/step-9/app.config';

@Component({
  selector: 'app-conference-planner',
  imports: [ProjectApp, ProjectIdeas, ProjectNeeds, ProjectStep, RouterLink, SolutionFiles],
  templateUrl: './conference-planner.html',
  styleUrl: './conference-planner.css',
})
export class ConferencePlanner {
  protected readonly solutions = SOLUTIONS;
  /** The finished app's own address, empty until it has started. */
  protected readonly address = signal('');

  private readonly screen = viewChild.required<ElementRef<HTMLElement>>('screen');
  private readonly demo = new DemoApp();

  constructor() {
    // Only in the browser: the prerendered page has an empty screen.
    afterNextRender(() => void this.start());
  }

  private async start(): Promise<void> {
    await this.demo.start(this.screen().nativeElement, {
      root: App,
      providers: [
        ...appConfig.providers,
        // Shows the demo's address above it.
        provideEnvironmentInitializer(() => {
          const router = inject(Router);
          router.events.subscribe((event) => {
            if (event instanceof NavigationEnd) this.address.set(router.url);
          });
        }),
      ],
      url: '/',
    });
  }
}
