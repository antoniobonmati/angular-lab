import { ChangeDetectorRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { CounterWithEffect, CounterWithMethod } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-when-an-effect-is-wrong',
  imports: [BuildIt, CodeSample, CounterWithEffect, CounterWithMethod, Experiment, InDepth],
  templateUrl: './when-an-effect-is-wrong.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhenAnEffectIsWrong {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly counter = viewChild.required<CounterWithEffect | CounterWithMethod>('counter');

  protected readonly inMethod = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; lines: number; inMethod: boolean } | null>(
    null,
  );
  /** A new number draws a new counter. */
  protected readonly round = signal(0);

  protected setInMethod(inMethod: boolean): void {
    this.inMethod.set(inMethod);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Calls addThree() on a new counter and counts the lines it added to the log. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    // Draws the counter, which also lets its effect run for the first time.
    this.view.detectChanges();
    const counter = this.counter();
    const before = counter.log().length;
    counter.addThree();
    // Renders, as the next frame would. A component's effect runs as part of that.
    this.view.detectChanges();
    const lines = counter.log().length - before;
    this.result.set({ guess, lines, inMethod: this.inMethod() });
    this.progress.complete(this.slug());
  }

  protected readonly effectCode = `constructor() {
  effect(() => {
    const line = \`Count is \${this.count()}\`;
    this.log.update((log) => [...log, line]);
  });
}

addThree(): void {
  for (let time = 0; time < 3; time++) {
    this.count.update((count) => count + 1);
  }
}`;

  protected readonly methodCode = `addThree(): void {
  for (let time = 0; time < 3; time++) {
    this.count.update((count) => count + 1);
    this.write(); // adds "Count is …" to the log
  }
}`;

  // The "Now build it" solution: the source of note.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly noteCode = `@Component({
  selector: 'app-note',
  template: \`
    <label for="note">Note</label>
    <textarea id="note" [value]="text()" (input)="type($event)"></textarea>
    <p>Edits: {{ edits() }}</p>
  \`,
})
export class Note {
  readonly text = signal(localStorage.getItem('note') ?? '');
  readonly edits = signal(0);

  constructor() {
    // Keeps something outside Angular equal to the state. That is what an effect is for.
    effect(() => localStorage.setItem('note', this.text()));
  }

  type(event: Event): void {
    this.text.set((event.target as HTMLTextAreaElement).value);
    // Something that happened once per edit belongs to the edit.
    this.edits.update((edits) => edits + 1);
  }
}`;
}
