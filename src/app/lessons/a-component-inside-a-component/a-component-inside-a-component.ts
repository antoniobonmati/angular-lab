import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Review } from './review';

@Component({
  selector: 'app-a-component-inside-a-component',
  imports: [BuildIt, CodeSample, Experiment, Review],
  templateUrl: './a-component-inside-a-component.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class AComponentInsideAComponent {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many stars Angular drew. */
  protected readonly stars = signal<number | null>(null);

  // star.ts and review.ts, which the stage runs. The spec checks they are the same.
  protected readonly starCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-star',
  template: '★',
})
export class Star {}`;

  protected readonly reviewCode = `import { Component } from '@angular/core';
import { Star } from './star';

@Component({
  selector: 'app-review',
  imports: [Star],
  template: \`
    <p>A good film</p>
    <app-star />
    <app-star />
    <app-star />
  \`,
})
export class Review {}`;

  protected readonly pageCode = `<app-review />
<app-review />`;

  protected readonly treeCode = `the page
├─ app-review
│  ├─ app-star
│  ├─ app-star
│  └─ app-star
└─ app-review
   ├─ app-star
   ├─ app-star
   └─ app-star`;

  protected readonly generateCode = 'ng generate component star';

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionTip = `<p>Save often and watch the browser.</p>`;

  protected readonly solutionClass = `import { Component } from '@angular/core';
import { Tip } from './tip/tip';

@Component({
  selector: 'app-root',
  imports: [Tip],
  templateUrl: './app.html',
})
export class App {}`;

  protected readonly solutionTemplate = `<app-tip />
<app-tip />`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        this.stars.set(this.page().nativeElement.querySelectorAll('app-star').length);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
