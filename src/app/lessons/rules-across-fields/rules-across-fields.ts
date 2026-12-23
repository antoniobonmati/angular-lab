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
import { OrderForm } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-rules-across-fields',
  imports: [BuildIt, CodeSample, Experiment, InDepth, OrderForm],
  templateUrl: './rules-across-fields.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class RulesAcrossFields {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');
  private readonly orderForm = viewChild.required(OrderForm);

  protected readonly post = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; post: boolean } | null>(null);
  /** A new number draws a new form. */
  protected readonly round = signal(0);

  protected setPost(post: boolean): void {
    this.post.set(post);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Changes the email in the real box of a new form, and counts the errors of the whole form. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const box = (name: string) =>
      this.demo().nativeElement.querySelector<HTMLInputElement>(`[data-box="${name}"]`)!;
    const post = this.post();
    if (post) box('post').click();
    box('email').value = 'grace@example.com';
    box('email').dispatchEvent(new Event('input'));
    const order = this.orderForm().order;
    // What sending would do: every field counts as visited, so the messages show.
    order().markAsTouched();
    this.result.set({ guess, count: order().errorSummary().length, post });
    this.progress.complete(this.slug());
  }

  protected readonly schemaCode = `form(this.model, (path) => {
  email(path.email);
  validate(path.repeat, ({ value, valueOf }) =>
    value() === valueOf(path.email)
      ? undefined
      : { kind: 'mismatch', message: 'The two emails differ.' },
  );
  disabled(path.address, {
    when: ({ valueOf }) =>
      valueOf(path.post)
        ? false
        : 'Tick “Send it by post” to write an address.',
  });
  required(path.address, { message: 'Write the address to send it to.' });
});`;

  protected readonly errorCode = `@if (order.repeat().touched() && order.repeat().invalid()) {
  <p id="repeat-error">{{ order.repeat().errors()[0].message }}</p>
}`;

  // The "Now build it" solution: the source of register.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly registerCode = `@Component({
  selector: 'app-register',
  imports: [FormField, FormRoot],
  template: \`
    <form [formRoot]="register">
      <label for="email">Email</label>
      <input id="email" type="email" [formField]="register.email" aria-describedby="email-error" />
      <p id="email-error">{{ error(register.email) }}</p>

      <label for="repeat">Repeat the email</label>
      <input
        id="repeat"
        type="email"
        [formField]="register.repeat"
        aria-describedby="repeat-error"
      />
      <p id="repeat-error">{{ error(register.repeat) }}</p>

      <button>Register</button>
    </form>
    <p role="status">{{ done() }}</p>
  \`,
})
export class Register {
  readonly done = signal('');
  private readonly model = signal({ email: '', repeat: '' });

  readonly register = form(
    this.model,
    (path) => {
      required(path.email, { message: 'Write your email.' });
      validate(path.repeat, ({ value, valueOf }) =>
        value() === valueOf(path.email)
          ? undefined
          : { kind: 'mismatch', message: 'The two emails differ.' },
      );
    },
    {
      submission: {
        action: async () => this.done.set('Registered.'),
        // Takes the visitor, keyboard and screen reader included, to the first mistake.
        onInvalid: (form) => form().errorSummary()[0].fieldTree().focusBoundControl(),
      },
    },
  );

  error(field: FieldTree<string>): string {
    return field().touched() ? (field().errors()[0]?.message ?? '') : '';
  }
}`;
}
