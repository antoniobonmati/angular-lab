// Two delivery pickers. Both get their list "from the shop" again and again.
import { Component, linkedSignal, signal } from '@angular/core';

export interface Option {
  readonly id: string;
  readonly name: string;
}

const NAMES = ['Post', 'Courier', 'Express'];

/** A new array of new objects every time, as every response from a server is. */
const load = (names = NAMES): Option[] => names.map((name) => ({ id: name, name }));

const VIEW = `
  <fieldset>
    <legend>Delivery</legend>
    @for (option of options(); track option.id) {
      <label>
        <input
          type="radio"
          name="delivery"
          [checked]="option.id === chosen().id"
          (change)="chosen.set(option)"
        />
        {{ option.name }}
      </label>
    }
  </fieldset>
  <button type="button" class="btn reload" (click)="reload()">Load the list again</button>
  <button type="button" class="btn shorten" (click)="shorten()">Load it without Express</button>
`;

abstract class Picker {
  readonly options = signal(load());

  reload(): void {
    this.options.set(load());
  }

  shorten(): void {
    this.options.set(load(NAMES.slice(0, 2)));
  }
}

/** The choice is the first option of whatever list is there. */
@Component({ selector: 'app-picker-first', template: VIEW, styleUrl: './picker.css' })
export class PickerFirst extends Picker {
  readonly chosen = linkedSignal(() => this.options()[0]);
}

/** The computation looks at what was chosen before. */
@Component({ selector: 'app-picker-kept', template: VIEW, styleUrl: './picker.css' })
export class PickerKept extends Picker {
  readonly chosen = linkedSignal<Option[], Option>({
    source: this.options,
    computation: (options, previous) =>
      options.find((option) => option.id === previous?.value.id) ?? options[0],
  });
}
