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
import { Greeting } from './greeting';

@Component({
  selector: 'app-show-a-value',
  imports: [BuildIt, CodeSample, Experiment, Greeting],
  templateUrl: './show-a-value.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class ShowAValue {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** Which of the three the page turned out to show. */
  protected readonly shown = signal<number | null>(null);

  // greeting.ts, which the stage runs. The spec checks they are the same.
  protected readonly greetingCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-greeting',
  template: '<p>Hello, {{ name }}</p>',
})
export class Greeting {
  readonly name = '<b>Ada</b>';
}`;

  // expressions.html, rendered by the spec.
  protected readonly expressionsCode = `<p>{{ name.toUpperCase() }}</p>
<p>Total: {{ price * quantity }}</p>
<p>{{ quantity > 1 ? 'apples' : 'apple' }}</p>`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly price = 4;
  protected readonly quantity = 3;
}`;

  protected readonly solutionTemplate = `<p>{{ quantity }} apples cost {{ price * quantity }}</p>`;

  constructor() {
    // Runs after Angular has drawn the page, and only in the browser.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const page = this.page().nativeElement;
        this.shown.set(page.querySelector('b') ? 1 : page.textContent.includes('<b>') ? 2 : 3);
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
