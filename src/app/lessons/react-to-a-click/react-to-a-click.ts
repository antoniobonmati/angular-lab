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
import { Counter } from './counter';

@Component({
  selector: 'app-react-to-a-click',
  imports: [BuildIt, CodeSample, Counter, Experiment],
  templateUrl: './react-to-a-click.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './react-to-a-click.css',
  ],
})
export class ReactToAClick {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly counter = viewChild(Counter);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many times add() had run after the demo's two presses. */
  protected readonly ran = signal<number | null>(null);

  // counter.ts, which the stage runs. The spec checks they are the same.
  protected readonly counterCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-counter',
  template: \`
    <button (click)="add()" type="button" class="btn">Add one</button>
    <p>Runs of add(): {{ count() }}</p>
  \`,
})
export class Counter {
  readonly count = signal(0);

  add() {
    this.count.set(this.count() + 1);
  }
}`;

  // events.html, rendered by the spec.
  protected readonly eventsCode = `<button type="button" (dblclick)="add()">Press twice</button>
<input aria-label="Message" (keydown.enter)="send()" />
<input aria-label="Search" (input)="search()" />`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly likes = signal(0);

  protected like() {
    this.likes.set(this.likes() + 1);
  }
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="like()">Like</button>
<button type="button" (click)="likes.set(0)">Reset</button>
<p>Likes: {{ likes() }}</p>`;

  constructor() {
    // Runs after Angular has drawn the counter: presses its real button twice.
    afterRenderEffect({
      read: () => {
        const counter = this.counter();
        if (!counter || this.ran() !== null) return;
        const button = this.page().nativeElement.querySelector('button');
        button?.click();
        button?.click();
        this.ran.set(counter.count());
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
