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
import { Basket } from './basket';

@Component({
  selector: 'app-why-changing-the-array-did-nothing',
  imports: [Basket, BuildIt, CodeSample, Experiment],
  templateUrl: './why-changing-the-array-did-nothing.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './why-changing-the-array-did-nothing.css',
  ],
})
export class WhyChangingTheArrayDidNothing {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly basket = viewChild.required(Basket);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** How many fruits the page listed after the push. */
  protected readonly shown = signal<number | null>(null);

  // basket.ts, which the stage runs. The spec checks they are the same.
  protected readonly basketCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-basket',
  template: \`
    <ul>
      @for (fruit of fruits(); track $index) {
        <li>{{ fruit }}</li>
      }
    </ul>
    <button (click)="addPlum()" type="button" class="btn">Add a plum</button>
  \`,
})
export class Basket {
  readonly fruits = signal(['Apple', 'Banana']);

  addPear() {
    const fruits = this.fruits();
    fruits.push('Pear');
    this.fruits.set(fruits);
  }

  addPlum() {
    this.fruits.set([...this.fruits(), 'Plum']);
  }
}`;

  // new-arrays.ts, rendered by the spec.
  protected readonly newArraysCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-new-arrays',
  template: '<p>{{ fruits().join(", ") }}</p>',
})
export class NewArrays {
  readonly fruits = signal(['Apple', 'Banana']);

  add(name: string) {
    this.fruits.update((fruits) => [...fruits, name]);
  }

  remove(name: string) {
    this.fruits.update((fruits) => fruits.filter((fruit) => fruit !== name));
  }
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly guests = signal(['Ana', 'Ben']);
  protected readonly count = computed(() => this.guests().length);

  protected invite() {
    this.guests.update((guests) => [...guests, 'Carla']);
  }
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="invite()">Invite Carla</button>
<ul>
  @for (guest of guests(); track $index) {
    <li>{{ guest }}</li>
  }
</ul>
<p>Guests: {{ count() }}</p>`;

  constructor() {
    // Runs after Angular has drawn the lesson again, with the push already done.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        const listed = this.page().nativeElement.querySelectorAll('li').length;
        this.shown.update((shown) => shown ?? listed);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.basket().addPear();
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
