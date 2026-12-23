// Two counters that keep a log of their count: one from an effect, one from the method.
import { Component, effect, signal } from '@angular/core';

const VIEW = `
  <p>Count: <output>{{ count() }}</output></p>
  <button type="button" class="btn add" (click)="addThree()">Add 3, one at a time</button>
  <p>The log:</p>
  <ol>
    @for (line of log(); track $index) {
      <li>{{ line }}</li>
    }
  </ol>
`;

abstract class Counter {
  readonly count = signal(0);
  readonly log = signal<string[]>([]);

  protected write(): void {
    const line = `Count is ${this.count()}`;
    this.log.update((log) => [...log, line]);
  }
}

/** An effect watches the count and writes the log. */
@Component({ selector: 'app-counter-effect', template: VIEW, styleUrl: './counter.css' })
export class CounterWithEffect extends Counter {
  constructor() {
    super();
    effect(() => {
      const line = `Count is ${this.count()}`;
      this.log.update((log) => [...log, line]);
    });
  }

  addThree(): void {
    for (let time = 0; time < 3; time++) this.count.update((count) => count + 1);
  }
}

/** The method that changes the count writes the log. */
@Component({ selector: 'app-counter-method', template: VIEW, styleUrl: './counter.css' })
export class CounterWithMethod extends Counter {
  addThree(): void {
    for (let time = 0; time < 3; time++) {
      this.count.update((count) => count + 1);
      this.write();
    }
  }
}
