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
import { PlainCount } from './plain-count';
import { SignalCount } from './signal-count';

@Component({
  selector: 'app-a-value-angular-can-watch',
  imports: [BuildIt, CodeSample, Experiment, PlainCount, SignalCount],
  templateUrl: './a-value-angular-can-watch.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './a-value-angular-can-watch.css',
  ],
})
export class AValueAngularCanWatch {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly plain = viewChild.required(PlainCount);
  private readonly watched = viewChild.required(SignalCount);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** The number the "Plain field" line showed once the timers had run. */
  protected readonly shown = signal<number | null>(null);

  // plain-count.ts and signal-count.ts, which the stage runs. The spec checks they are the same.
  protected readonly plainCode = `import { Component } from '@angular/core';

@Component({
  selector: 'app-plain-count',
  template: \`
    <p>Plain field: {{ count }}</p>
    <button (click)="add()" type="button" class="btn">Add one to the field</button>
  \`,
})
export class PlainCount {
  count = 0;

  add() {
    this.count = this.count + 1;
  }

  threeLater() {
    setTimeout(() => (this.count = 3), 500);
  }
}`;

  protected readonly signalCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-signal-count',
  template: '<p>Signal: {{ count() }}</p>',
})
export class SignalCount {
  readonly count = signal(0);

  threeLater() {
    setTimeout(() => this.count.set(3), 500);
  }
}`;

  // steps.ts, run by the spec.
  protected readonly stepsCode = `import { signal } from '@angular/core';

export function steps() {
  const score = signal(10); // starts at 10
  score.set(20); // put a new value in
  score.update((old) => old + 5); // make it from the old one
  return score(); // read it: 25
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly message = signal('Not sent.');

  protected send() {
    this.message.set('Sending…');
    setTimeout(() => this.message.set('Sent.'), 1000);
  }
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="send()">Send</button>
<p>{{ message() }}</p>`;

  constructor() {
    // Runs again after Angular has drawn the signal's new value.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null || this.watched().count() !== 3) return;
        const line = this.page().nativeElement.querySelector('app-plain-count p');
        const number = Number(line?.textContent?.replace(/\D/g, ''));
        this.shown.update((shown) => shown ?? number);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.plain().threeLater();
      this.watched().threeLater();
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
