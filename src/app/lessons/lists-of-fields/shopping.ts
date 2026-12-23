import { Component, computed, signal } from '@angular/core';
import { applyEach, form, FormField, min, minLength, required } from '@angular/forms/signals';

@Component({
  selector: 'app-shopping',
  imports: [FormField],
  template: `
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
  `,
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
    return list ?? (count ? `Fix ${count} to go.` : 'Ready to buy.');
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
}
