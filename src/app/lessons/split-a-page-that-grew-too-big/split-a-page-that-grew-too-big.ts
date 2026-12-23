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
import { ShoppingPage } from './shopping-page';

@Component({
  selector: 'app-split-a-page-that-grew-too-big',
  imports: [BuildIt, CodeSample, Experiment, ShoppingPage],
  templateUrl: './split-a-page-that-grew-too-big.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './split-a-page-that-grew-too-big.css',
  ],
})
export class SplitAPageThatGrewTooBig {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** The number on the "To buy" line after the demo's press. */
  protected readonly shown = signal<number | null>(null);

  // shopping-page.ts, which the stage runs. The spec checks they are the same.
  protected readonly pageCode = `import { Component, signal } from '@angular/core';
import { ShoppingList } from './shopping-list';
import { ShoppingTotal } from './shopping-total';

@Component({
  selector: 'app-shopping-page',
  imports: [ShoppingList, ShoppingTotal],
  template: \`
    <app-shopping-total [count]="items().length" />
    <app-shopping-list [items]="items()" (bought)="bought($event)" />
  \`,
})
export class ShoppingPage {
  readonly items = signal(['Bread', 'Milk', 'Eggs']);

  bought(item: string) {
    this.items.update((items) => items.filter((other) => other !== item));
  }
}`;

  // The page before and after the split: big-page.ts is rendered by the spec.
  protected readonly bigCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-big-page',
  template: \`
    <p>To buy: {{ items().length }}</p>
    @for (item of items(); track item) {
      <button (click)="bought(item)" type="button" class="btn">Bought {{ item }}</button>
    }
  \`,
})
export class BigPage {
  readonly items = signal(['Bread', 'Milk', 'Eggs']);

  bought(item: string) {
    this.items.update((items) => items.filter((other) => other !== item));
  }
}`;

  protected readonly totalCode = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-shopping-total',
  template: '<p>To buy: {{ count() }}</p>',
})
export class ShoppingTotal {
  readonly count = input.required<number>();
}`;

  protected readonly listCode = `import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-shopping-list',
  template: \`
    @for (item of items(); track item) {
      <button (click)="bought.emit(item)" type="button" class="btn">Bought {{ item }}</button>
    }
  \`,
  styles: ':host { display: flex; flex-wrap: wrap; gap: 8px; }',
})
export class ShoppingList {
  readonly items = input.required<string[]>();
  readonly bought = output<string>();
}`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionCount = `import { Component, input } from '@angular/core';

@Component({
  selector: 'app-task-count',
  template: '<p>Left: {{ count() }}</p>',
})
export class TaskCount {
  readonly count = input.required<number>();
}`;

  protected readonly solutionList = `import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-task-list',
  template: \`
    @for (task of tasks(); track task) {
      <button type="button" (click)="done.emit(task)">Done: {{ task }}</button>
    }
  \`,
})
export class TaskList {
  readonly tasks = input.required<string[]>();
  readonly done = output<string>();
}`;

  protected readonly solutionClass = `import { Component, signal } from '@angular/core';
import { TaskCount } from './task-count/task-count';
import { TaskList } from './task-list/task-list';

@Component({
  selector: 'app-root',
  imports: [TaskCount, TaskList],
  templateUrl: './app.html',
})
export class App {
  protected readonly tasks = signal(['Cook', 'Clean']);

  protected finish(done: string) {
    this.tasks.update((tasks) => tasks.filter((task) => task !== done));
  }
}`;

  protected readonly solutionTemplate = `<app-task-count [count]="tasks().length" />
<app-task-list [tasks]="tasks()" (done)="finish($event)" />`;

  constructor() {
    // Runs after Angular has drawn what the press changed.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const line = this.page().nativeElement.querySelector('app-shopping-total p');
        const count = Number(line?.textContent?.replace(/\D/g, ''));
        this.shown.update((shown) => shown ?? count);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.page().nativeElement.querySelector('button')?.click();
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
