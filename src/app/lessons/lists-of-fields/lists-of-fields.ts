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
import { GuestObjects, GuestStrings } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-lists-of-fields',
  imports: [BuildIt, CodeSample, Experiment, GuestObjects, GuestStrings, InDepth],
  templateUrl: './lists-of-fields.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ListsOfFields {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly strings = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number; strings: boolean } | null>(
    null,
  );
  /** A new number draws a new list. */
  protected readonly round = signal(0);

  protected setStrings(strings: boolean): void {
    this.strings.set(strings);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Leaves the second box of a new list, removes the first guest, and counts the messages. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelectorAll('input')[1].dispatchEvent(new Event('blur'));
    this.view.detectChanges();
    demo.querySelector<HTMLButtonElement>('li button')!.click();
    this.view.detectChanges();
    const count = demo.querySelectorAll('.error').length;
    this.result.set({ guess, count, strings: this.strings() });
    this.progress.complete(this.slug());
  }

  protected readonly listCode = `readonly model = signal({
  guests: [{ name: 'Ada' }, { name: '' }, { name: 'Linus' }],
});

readonly party = form(this.model, (path) => {
  applyEach(path.guests, (guest) => required(guest.name));
});

remove(index: number): void {
  this.model.update(({ guests }) => ({
    guests: guests.filter((_, i) => i !== index),
  }));
}`;

  protected readonly templateCode = `@for (guest of party.guests; track guest; let i = $index) {
  <label [for]="'guest-' + i">Guest {{ i + 1 }}</label>
  <input [id]="'guest-' + i" [formField]="guest.name" />
  @if (guest.name().touched() && guest.name().invalid()) {
    <p>Write a name.</p>
  }
}`;

  // The "Now build it" solution: the source of shopping.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly shoppingCode = `@Component({
  selector: 'app-shopping',
  imports: [FormField],
  template: \`
    @for (line of shopping.lines; track line; let i = $index) {
      <fieldset>
        <legend>Line {{ i + 1 }}</legend>

        <label [for]="'item-' + i">Item</label>
        <input
          [id]="'item-' + i"
          [formField]="line.item"
          [attr.aria-invalid]="line.item().invalid()"
          [attr.aria-describedby]="'item-error-' + i"
        />
        <p [id]="'item-error-' + i">{{ line.item().errors()[0]?.message }}</p>

        <label [for]="'amount-' + i">How many</label>
        <input
          [id]="'amount-' + i"
          type="number"
          [formField]="line.amount"
          [attr.aria-invalid]="line.amount().invalid()"
          [attr.aria-describedby]="'amount-error-' + i"
        />
        <p [id]="'amount-error-' + i">
          @if (line.amount().errors()[0]; as error) {
            <!-- Half a number, such as “1e”, is an error without a message. -->
            {{ error.message ?? 'Write a number.' }}
          }
        </p>

        <button type="button" class="remove" (click)="remove(i, addButton)">Remove</button>
      </fieldset>
    }
    <button #addButton type="button" class="add" (click)="add()">Add a line</button>
    <p role="status">{{ problem() }}</p>
  \`,
})
export class Shopping {
  private readonly model = signal({ lines: [{ item: 'Tea', amount: 1 }] });

  readonly shopping = form(this.model, (path) => {
    minLength(path.lines, 1, { message: 'Add at least one line.' });
    applyEach(path.lines, (line) => {
      required(line.item, { message: 'Name every item.' });
      required(line.amount, { message: 'Ask for at least 1.' });
      min(line.amount, 1, { message: 'Ask for at least 1.' });
    });
  });

  // The list's own message, or how many boxes still show one.
  protected readonly problem = computed(() => {
    const list = this.shopping.lines().errors()[0]?.message;
    const count = this.shopping().errorSummary().length;
    return list ?? (count ? \`Fix \${count} to go.\` : 'Ready to buy.');
  });

  add(): void {
    this.model.update(({ lines }) => ({ lines: [...lines, { item: '', amount: 1 }] }));
  }

  remove(index: number, addButton: HTMLButtonElement): void {
    this.model.update(({ lines }) => ({ lines: lines.filter((_, i) => i !== index) }));
    // The button is gone with its line: put the keyboard on the next one.
    const next = this.shopping.lines[index];
    if (next) next.item().focusBoundControl();
    else addButton.focus();
  }
}`;
}
