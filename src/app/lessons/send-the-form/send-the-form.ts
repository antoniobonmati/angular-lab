import {
  ApplicationRef,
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
import { Join } from './join';

@Component({
  selector: 'app-send-the-form',
  imports: [BuildIt, CodeSample, Experiment, Join],
  templateUrl: './send-the-form.html',
  styleUrls: ['../../lesson/lesson.css', '../create-and-run-your-first-app/first-component.css'],
})
export class SendTheForm {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new, empty form. 0 before the first run. */
  protected readonly round = signal(0);

  // join.ts, which the stage runs, without the line that gives it the demo's look. The spec checks
  // they are the same.
  protected readonly joinCode = `import { Component, computed, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  selector: 'app-join',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="signup">
      <label for="join-name">Name</label>
      <input
        id="join-name"
        autocomplete="name"
        [formField]="signup.name"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'join-name-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="join-name-error">{{ signup.name().errors()[0].message }}</p>
      }
      <button type="submit" class="btn">Send</button>
    </form>
    <p class="count">Runs of send: {{ runs() }}</p>
    <p role="status">{{ welcome() }}</p>
  \`,
})
export class Join {
  private readonly model = signal({ name: '' });
  protected readonly runs = signal(0);
  protected readonly welcome = signal('');

  protected readonly signup = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Enter your name.' });
    },
    {
      submission: {
        action: async () => this.send(),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly wrong = computed(
    () => this.signup.name().touched() && this.signup.name().invalid(),
  );

  private send() {
    this.runs.update((runs) => runs + 1);
    this.welcome.set(\`Welcome, \${this.model().name}.\`);
  }
}`;

  protected readonly submitCode = `submission: {
  // Your send code. It runs only when every rule passes.
  action: async () => this.send(),
  // Otherwise: put the cursor in the first wrong box.
  onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
},`;

  protected readonly templateCode = `<form [formRoot]="signup">
  <!-- the label and the input -->
  <button type="submit">Send</button>
</form>`;

  // The files of solution/, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, computed, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';

@Component({
  selector: 'app-root',
  imports: [FormField, FormRoot],
  templateUrl: './app.html',
})
export class App {
  private readonly model = signal({ title: '' });
  protected readonly books = signal<string[]>([]);

  protected readonly book = form(
    this.model,
    (path) => {
      required(path.title, { message: 'Enter a title.' });
    },
    {
      submission: {
        action: async () => this.books.update((books) => [...books, this.model().title]),
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected readonly wrong = computed(
    () => this.book.title().touched() && this.book.title().invalid(),
  );
}`;

  protected readonly solutionTemplate = `<form [formRoot]="book">
  <label for="title">Title</label>
  <input
    id="title"
    autocomplete="off"
    [formField]="book.title"
    [attr.aria-invalid]="wrong()"
    [attr.aria-describedby]="wrong() ? 'title-error' : null"
  />
  @if (wrong()) {
    <p id="title-error">{{ book.title().errors()[0].message }}</p>
  }
  <button type="submit">Add</button>
</form>
<ul>
  @for (title of books(); track $index) {
    <li>{{ title }}</li>
  }
</ul>`;

  /** Presses Send on a new, empty form, and reads how often the send code ran. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    this.result.set(null);
    this.round.update((round) => round + 1);
    await this.app.whenStable();

    const stage = this.stage().nativeElement;
    // The form will take the cursor to its box: give it back to where the visitor had it.
    const focused = stage.ownerDocument.activeElement as HTMLElement | null;
    stage.querySelector('button')!.click();
    await this.app.whenStable();
    focused?.focus();
    const runs = stage.querySelector('.count')!.textContent!;
    this.result.set({ guess, count: Number(/\d+/.exec(runs)![0]) });
  }
}
