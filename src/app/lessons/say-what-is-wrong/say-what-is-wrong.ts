import { ApplicationRef, Component, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { NameField } from './name-field';

@Component({
  selector: 'app-say-what-is-wrong',
  imports: [BuildIt, CodeSample, Experiment, NameField],
  templateUrl: './say-what-is-wrong.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class SayWhatIsWrong {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  /** The form on the stage, once it is drawn. */
  protected readonly field = viewChild(NameField);

  protected readonly guess = signal<number | null>(null);
  protected readonly running = signal(false);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);

  // name-field.ts, which the stage runs, without the line that gives it the demo's look. The spec
  // checks they are the same.
  protected readonly fieldCode = `import { Component, computed, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-name-field',
  imports: [FormField],
  template: \`
    <label for="wanted-name">Name</label>
    <input
      id="wanted-name"
      autocomplete="name"
      [formField]="signup.name"
      [attr.aria-invalid]="wrong()"
      [attr.aria-describedby]="wrong() ? 'wanted-name-error' : null"
    />
    @if (wrong()) {
      <p class="error" id="wanted-name-error">{{ signup.name().errors()[0].message }}</p>
    }
  \`,
})
export class NameField {
  private readonly model = signal({ name: '' });
  readonly signup = form(this.model, (path) => {
    required(path.name, { message: 'Enter your name.' });
  });

  protected readonly wrong = computed(
    () => this.signup.name().touched() && this.signup.name().invalid(),
  );
}`;

  protected readonly ruleCode = `protected readonly signup = form(this.model, (path) => {
  required(path.name, { message: 'Enter your name.' });
});`;

  protected readonly showCode = `protected readonly wrong = computed(
  () => this.signup.name().touched() && this.signup.name().invalid(),
);`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, computed, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField],
  templateUrl: './app.html',
})
export class App {
  private readonly model = signal({ title: '' });
  protected readonly book = form(this.model, (path) => {
    required(path.title, { message: 'Enter a title.' });
  });

  protected readonly wrong = computed(
    () => this.book.title().touched() && this.book.title().invalid(),
  );
}`;

  protected readonly solutionTemplate = `<label for="title">Title</label>
<input
  id="title"
  autocomplete="off"
  [formField]="book.title"
  [attr.aria-invalid]="wrong()"
  [attr.aria-describedby]="wrong() ? 'title-error' : null"
/>
@if (wrong()) {
  <p id="title-error">{{ book.title().errors()[0].message }}</p>
}`;

  /** Draws the form and asks its field how many errors it has, without touching it. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.running.set(true);
    await this.app.whenStable();
    const count = this.field()!.signup.name().errors().length;
    this.result.set({ guess, count });
  }
}
