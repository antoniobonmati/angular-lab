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
import { Board } from './board';

@Component({
  selector: 'app-styles-that-stay-home',
  imports: [BuildIt, Board, CodeSample, Experiment],
  templateUrl: './styles-that-stay-home.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class StylesThatStayHome {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many of the board's paragraphs have a background. */
  protected readonly painted = signal<number | null>(null);

  // card.ts and board.ts, which the stage runs. The spec checks they are the same.
  protected readonly cardCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<p>I am inside the card.</p>',
  styles: \`
    p {
      background-color: var(--mark);
      color: var(--code);
    }
  \`,
})
export class Card {}`;

  protected readonly boardCode = `import { Component } from '@angular/core';
import { Card } from './card';

@Component({
  selector: 'app-board',
  imports: [Card],
  template: \`
    <p>I am written by the board.</p>
    <p>So am I.</p>
    <app-card />
  \`,
})
export class Board {}`;

  protected readonly attributesCode = `<p>I am written by the board.</p>
<p>So am I.</p>
<app-card>
  <p _ngcontent-card>I am inside the card.</p>
</app-card>

/* the card's CSS, as the browser gets it */
p[_ngcontent-card] { … }`;

  protected readonly hostCode = `:host {
  display: block;
  margin-top: 12px;
}`;

  // solution/tip/tip.css and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionStyles = `p {
  border: 2px solid;
  padding: 8px;
}`;

  protected readonly solutionTemplate = `<p>This paragraph is mine.</p>
<app-tip />
<app-tip />`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const page = this.page().nativeElement;
        const background = (element: Element) => getComputedStyle(element).backgroundColor;
        // The pretend page has no background, so it is what an unpainted paragraph looks like.
        const painted = [...page.querySelectorAll('app-board p')].filter(
          (p) => background(p) !== background(page),
        );
        this.painted.set(painted.length);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
