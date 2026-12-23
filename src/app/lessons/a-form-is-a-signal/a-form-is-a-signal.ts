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
import { ProfileNow, ProfileOnBlur } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-a-form-is-a-signal',
  imports: [BuildIt, CodeSample, Experiment, InDepth, ProfileNow, ProfileOnBlur],
  templateUrl: './a-form-is-a-signal.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class AFormIsASignal {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly onBlur = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; onBlur: boolean } | null>(
    null,
  );
  /** A new number draws a new form. */
  protected readonly round = signal(0);

  protected setOnBlur(onBlur: boolean): void {
    this.onBlur.set(onBlur);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Types into the real box of a new form, without leaving it, and reads the three lines. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    const box = demo.querySelector('input')!;
    box.value = 'Grace';
    box.dispatchEvent(new Event('input'));
    this.view.detectChanges();
    const count = [...demo.querySelectorAll('dd')].filter(
      (line) => line.textContent?.trim() === 'Grace',
    ).length;
    this.result.set({ guess, count, onBlur: this.onBlur() });
    this.progress.complete(this.slug());
  }

  protected readonly formCode = `readonly model = signal({ name: 'Ada' });
readonly profile = form(this.model);`;

  protected readonly templateCode = `<label for="name">Name</label>
<input id="name" [formField]="profile.name" />

{{ model().name }}
{{ profile.name().value() }}
{{ profile.name().controlValue() }}`;

  protected readonly blurCode = `readonly profile = form(this.model, (path) => {
  debounce(path.name, 'blur');
});`;

  // The "Now build it" solution: the source of signup.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly signupCode = `const START = { name: '', newsletter: false };

@Component({
  selector: 'app-signup',
  imports: [FormField, JsonPipe],
  template: \`
    <label for="signup-name">Name</label>
    <input id="signup-name" [formField]="signup.name" />
    <label><input type="checkbox" [formField]="signup.newsletter" /> Send me news</label>
    <button type="button" (click)="reset()">Reset</button>
    <pre>{{ model() | json }}</pre>
  \`,
})
export class Signup {
  readonly model = signal(START);
  readonly signup = form(this.model);

  reset(): void {
    // Puts the value back, and forgets that the fields were touched or changed.
    this.signup().reset(START);
  }
}`;
}
