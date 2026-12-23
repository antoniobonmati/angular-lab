import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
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
import { TitleDebounced, TitleNow } from './demo';
import { InDepth } from './in-depth';

const TITLE = 'Dracula';
const pause = () => new Promise((resolve) => setTimeout(resolve, 100));

@Component({
  selector: 'app-ask-the-server',
  imports: [BuildIt, CodeSample, Experiment, InDepth, TitleDebounced, TitleNow],
  templateUrl: './ask-the-server.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AskTheServer {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly form = viewChild.required<TitleNow | TitleDebounced>('form');
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');
  private destroyed = false;

  protected readonly debounced = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    count: number;
    debounced: boolean;
  } | null>(null);
  /** A new number draws a new form, and drops whatever was still typing into the old one. */
  protected readonly round = signal(0);

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setDebounced(debounced: boolean): void {
    this.debounced.set(debounced);
    this.round.update((round) => round + 1);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Types the title into the real box, one letter every 100 ms, then waits for the answer. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = this.round() + 1;
    this.round.set(round);
    this.result.set(null);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    const box = demo.querySelector('input')!;
    const dropped = () => this.destroyed || this.round() !== round;

    for (let length = 1; length <= TITLE.length; length++) {
      box.value = TITLE.slice(0, length);
      box.dispatchEvent(new Event('input'));
      await pause();
      if (dropped()) return;
    }
    // Pending covers the debounce wait and the request.
    while (this.form().book.title().pending()) {
      await pause();
      if (dropped()) return;
    }
    const count = demo.querySelectorAll('li').length;
    this.result.set({ guess, count, debounced: this.debounced() });
  }

  protected readonly schemaCode = `form(this.model, (path) => {
  required(path.title);
  minLength(path.title, 3);
  validateHttp<string, Book[]>(path.title, {
    request: ({ value }) =>
      \`/api/books?q=\${encodeURIComponent(value())}&delay=200\`,
    onSuccess: (books, { value }) =>
      books.some((book) => book.title === value())
        ? { kind: 'taken', message: 'Already on the shelf.' }
        : undefined,
    onError: () => ({ kind: 'unchecked', message: 'Could not check.' }),
  });
});`;

  protected readonly debounceCode = `validateHttp<string, Book[]>(path.title, {
  request: ({ value }) => \`/api/books?q=\${value()}\`,
  debounce: 300,
  // onSuccess and onError as before
});`;

  // The "Now build it" solution: the source of username.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly usernameCode = `const TAKEN = ['admin', 'ada'];

@Component({
  selector: 'app-username',
  imports: [FormField],
  template: \`
    <label for="username">Username</label>
    <input id="username" [formField]="account.username" aria-describedby="username-status" />
    <p id="username-status" role="status">{{ status() }}</p>
    <button type="button" [disabled]="!account().valid()">Save</button>
  \`,
})
export class Username {
  private readonly model = signal({ username: '' });

  readonly account = form(this.model, (path) => {
    required(path.username);
    validateAsync(path.username, {
      params: ({ value }) => value(),
      factory: (params) =>
        resource({
          params,
          // Stands in for a request to your server.
          loader: ({ params }) =>
            new Promise<boolean>((resolve) =>
              setTimeout(() => resolve(TAKEN.includes(params)), 500),
            ),
        }),
      onSuccess: (taken) => (taken ? { kind: 'taken', message: 'That name is taken.' } : undefined),
      onError: () => ({ kind: 'unchecked', message: 'Could not check the name.' }),
    });
  });

  protected readonly status = computed(() => {
    const username = this.account.username();
    if (username.pending()) return 'Checking…';
    if (!username.value()) return '';
    return username.errors()[0]?.message ?? \`“\${username.value()}” is free.\`;
  });
}`;
}
