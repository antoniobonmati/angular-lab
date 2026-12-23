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
import {
  ProfileWithCopy,
  ProfileWithSchema,
  SignUpWithCopy,
  SignUpWithSchema,
} from './username-forms';

@Component({
  selector: 'app-reuse-the-same-rules',
  imports: [
    BuildIt,
    CodeSample,
    Experiment,
    ProfileWithCopy,
    ProfileWithSchema,
    SignUpWithCopy,
    SignUpWithSchema,
  ],
  templateUrl: './reuse-the-same-rules.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ReuseTheSameRules {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly shared = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws new forms. */
  protected readonly round = signal(0);

  protected setShared(shared: boolean): void {
    this.shared.set(shared);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // New forms, drawn at once, so that the page can fill them in and count the messages.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    for (const username of demo.querySelectorAll('input')) {
      username.value = 'ada';
      username.dispatchEvent(new Event('input'));
      username.dispatchEvent(new Event('blur'));
    }
    this.view.detectChanges();
    this.result.set({ guess, count: demo.querySelectorAll('.error').length });
    this.progress.complete(this.slug());
  }

  protected readonly copyCode = `// sign-up.ts
form(this.model, (path) => {
  required(path.username);
  minLength(path.username, 5);
});

// edit-profile.ts
form(this.model, (path) => {
  required(path.username);
  minLength(path.username, 3);
});`;

  protected readonly schemaCode = `// username-rules.ts
export const usernameRules = schema<string>((username) => {
  required(username, { message: 'Enter a username.' });
  minLength(username, 5, { message: 'Use at least 5 letters.' });
});

// sign-up.ts and edit-profile.ts
form(this.model, (path) => {
  apply(path.username, usernameRules);
});`;

  protected readonly ownRuleCode = `export const noSpaces = schema<string>((username) => {
  validate(username, ({ value }) =>
    value().includes(' ') ? { kind: 'spaces', message: 'No spaces.' } : null,
  );
});`;

  protected readonly wholeCode = `// A schema for one text, used as the whole form:
form(signal(''), usernameRules);

// A schema for an object, applied to two parts of one form:
apply(path.billing, addressRules);
apply(path.delivery, addressRules);`;

  // The "Now build it" solution: the source of the two files that build-it.spec.ts runs, and it
  // checks that this is the same code.
  protected readonly rulesSolution = `export const username = schema<string>((name) => {
  required(name, { message: 'Enter a username.' });
  minLength(name, 3, { message: 'Use at least 3 letters.' });
});`;
  protected readonly formsSolution = `@Component({
  selector: 'app-join-form',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="account">
      <label for="join-username">Choose a username</label>
      <input
        id="join-username"
        autocomplete="username"
        [formField]="account.username"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'join-username-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="join-username-error">{{ account.username().errors()[0].message }}</p>
      }
    </form>
  \`,
})
export class JoinForm {
  private readonly model = signal({ username: '' });
  protected readonly account = form(this.model, (path) => apply(path.username, username));

  protected wrong(): boolean {
    return this.account.username().touched() && this.account.username().invalid();
  }
}

@Component({
  selector: 'app-rename-form',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="account">
      <label for="rename-username">New username</label>
      <input
        id="rename-username"
        autocomplete="username"
        [formField]="account.username"
        [attr.aria-invalid]="wrong()"
        [attr.aria-describedby]="wrong() ? 'rename-username-error' : null"
      />
      @if (wrong()) {
        <p class="error" id="rename-username-error">{{ account.username().errors()[0].message }}</p>
      }
    </form>
  \`,
})
export class RenameForm {
  private readonly model = signal({ username: '' });
  protected readonly account = form(this.model, (path) => apply(path.username, username));

  protected wrong(): boolean {
    return this.account.username().touched() && this.account.username().invalid();
  }
}`;
}
