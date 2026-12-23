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
import { Fruits } from './fruits';

@Component({
  selector: 'app-repeat-it-for-every-item',
  imports: [BuildIt, CodeSample, Experiment, Fruits],
  templateUrl: './repeat-it-for-every-item.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class RepeatItForEveryItem {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly list = viewChild.required(Fruits);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');
  /** The <li> elements that were there before the mango. */
  private before: ReadonlySet<Element> = new Set();

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many <li> elements Angular created for the new list. */
  protected readonly created = signal<number | null>(null);

  // fruits.ts, which the stage runs. The spec checks they are the same.
  protected readonly fruitsCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-fruits',
  template: \`
    <ul>
      @for (fruit of fruits(); track fruit.id) {
        <li>{{ fruit.name }}</li>
      } @empty {
        <li>No fruit.</li>
      }
    </ul>
  \`,
})
export class Fruits {
  readonly fruits = signal([
    { id: 1, name: 'Apple' },
    { id: 2, name: 'Banana' },
    { id: 3, name: 'Cherry' },
  ]);

  addMango() {
    this.fruits.set([{ id: 4, name: 'Mango' }, ...this.fruits()]);
  }
}`;

  // numbered.html, rendered by the spec.
  protected readonly numberedCode = `<ul>
  @for (fruit of fruits(); track fruit.id) {
    <li>{{ $index + 1 }}. {{ fruit.name }}</li>
  }
</ul>`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly tasks = signal([
    { id: 1, title: 'Water the plants' },
    { id: 2, title: 'Call Grandma' },
  ]);
}`;

  protected readonly solutionTemplate = `<ul>
  @for (task of tasks(); track task.id) {
    <li>{{ task.title }}</li>
  } @empty {
    <li>Nothing to do.</li>
  }
</ul>
<button type="button" (click)="tasks.set([])">Clear</button>`;

  constructor() {
    // Runs after Angular has drawn the new list.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        this.list().fruits();
        const items = [...this.page().nativeElement.querySelectorAll('li')];
        this.created.update(
          (created) => created ?? items.filter((item) => !this.before.has(item)).length,
        );
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.before = new Set(this.page().nativeElement.querySelectorAll('li'));
      this.list().addMango();
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
