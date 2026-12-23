import {
  ChangeDetectorRef,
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
import { AddBook, AddBookByHand, AddBookWithSubmit } from './book-forms';

@Component({
  selector: 'app-what-happens-after-submit',
  imports: [AddBookByHand, AddBookWithSubmit, BuildIt, CodeSample, Experiment],
  templateUrl: './what-happens-after-submit.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhatHappensAfterSubmit {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<AddBook>('book');
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly useSubmit = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly sending = signal(false);
  /** A new number draws a new form, with a new server. */
  protected readonly round = signal(0);

  protected setUseSubmit(useSubmit: boolean): void {
    this.useSubmit.set(useSubmit);
    this.guess.set(null);
    this.result.set(null);
    this.sending.set(false);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();

    const stage = this.stage().nativeElement;
    const [title, author] = stage.querySelectorAll('input');
    title.value = 'Dune';
    title.dispatchEvent(new Event('input'));
    author.value = 'Frank Herbert';
    author.dispatchEvent(new Event('input'));
    this.view.detectChanges();

    this.sending.set(true);
    const button = stage.querySelector('button')!;
    button.click();
    button.click();
    button.click();

    const demo = this.demo();
    await Promise.all(demo.requests);
    // The switch or another run has replaced this form in the meantime.
    if (round !== this.round()) return;
    this.sending.set(false);
    this.result.set({ guess, count: demo.saved() });
    this.progress.complete(this.slug());
  }

  protected readonly byHandCode = `// <form (submit)="send($event)">
protected send(event: Event): void {
  event.preventDefault();
  if (this.book().valid()) this.save();
}`;

  protected readonly submitCode = `// <form [formRoot]="book">
protected readonly book = form(this.model, rules, {
  submission: { action: () => this.save() },
});

// <button type="submit">
//   {{ book().submitting() ? 'Sending…' : 'Add book' }}
// </button>`;

  protected readonly errorCode = `action: async () => {
  try {
    await this.save();
    return undefined;
  } catch {
    return { kind: 'server', message: 'The server could not save it.' };
  }
},

// In the template, inside the form:
@for (error of book().errors(); track error.kind) {
  <p role="alert">{{ error.message }}</p>
}`;

  protected readonly resetCode = `await this.save();
// Untouched again, and empty.
this.book().reset({ title: '', author: '' });`;

  // The "Now build it" solution: the source of guestbook.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly solutionCode = `@Service()
export class Guests {
  readonly names: string[] = [];

  async sign(name: string): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (name === 'error') throw new Error('The server is down');
    this.names.push(name);
  }
}

@Component({
  selector: 'app-guestbook',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="guestbook">
      <label for="guest-name">Your name</label>
      <input
        id="guest-name"
        autocomplete="name"
        [formField]="guestbook.name"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'guest-name-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="guest-name-error">{{ guestbook.name().errors()[0].message }}</p>
      }
      @for (error of guestbook().errors(); track error.kind) {
        <p class="error" role="alert">{{ error.message }}</p>
      }
      <button type="submit">{{ guestbook().submitting() ? 'Sending…' : 'Sign' }}</button>
      <p role="status">{{ thanks() }}</p>
    </form>
  \`,
})
export class Guestbook {
  private readonly guests = inject(Guests);
  private readonly entry = signal({ name: '' });
  protected readonly thanks = signal('');
  protected readonly guestbook = form(
    this.entry,
    (path) => required(path.name, { message: 'Enter your name.' }),
    {
      submission: {
        action: async () => {
          this.thanks.set('');
          try {
            await this.guests.sign(this.entry().name);
            this.thanks.set('Thank you for signing.');
            return undefined;
          } catch {
            return {
              kind: 'server',
              message: 'The server could not save it. Change the name to send again.',
            };
          }
        },
        onInvalid: (field) => field().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  protected wrong(): boolean {
    return this.guestbook.name().touched() && this.guestbook.name().invalid();
  }
}`;
}
