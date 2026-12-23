// A guest list twice: once with an object for each guest, once with plain strings.
import {
  Component,
  computed,
  Directive,
  ElementRef,
  signal,
  Signal,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { applyEach, FieldTree, form, FormField, required } from '@angular/forms/signals';

const VIEW = `
  <ul>
    @for (box of boxes(); track box; let i = $index) {
      <li>
        <label [for]="'guest-' + i">Guest {{ i + 1 }}</label>
        <input
          [id]="'guest-' + i"
          autocomplete="off"
          [formField]="box"
          [attr.aria-invalid]="shows(box)"
          [attr.aria-describedby]="shows(box) ? 'guest-error-' + i : null"
        />
        <button
          type="button"
          class="btn"
          [attr.aria-label]="'Remove guest ' + (i + 1)"
          (click)="remove(i, $event)"
        >
          Remove
        </button>
        @if (shows(box)) {
          <p class="error" [id]="'guest-error-' + i">Write a name.</p>
        }
      </li>
    }
  </ul>
  <button #addButton type="button" class="btn add" (click)="add()">Add a guest</button>
`;

@Directive()
abstract class GuestList<T> {
  protected abstract readonly model: WritableSignal<{ guests: readonly T[] }>;
  protected abstract readonly newGuest: () => T;
  /** The field of each name, in the order of the list. */
  protected abstract readonly boxes: Signal<readonly FieldTree<string, number | string>[]>;

  private readonly addButton = viewChild.required<ElementRef<HTMLButtonElement>>('addButton');

  protected add(): void {
    this.model.update(({ guests }) => ({ guests: [...guests, this.newGuest()] }));
  }

  protected remove(index: number, event: Event): void {
    const hadFocus = document.activeElement === event.currentTarget;
    this.model.update(({ guests }) => ({ guests: guests.filter((_, i) => i !== index) }));
    if (!hadFocus) return;
    // The button is gone with its row: a keyboard must not be left nowhere.
    const next = this.boxes()[index];
    if (next) next().focusBoundControl();
    else this.addButton().nativeElement.focus();
  }

  protected shows(box: FieldTree<string, number | string>): boolean {
    return box().touched() && box().invalid();
  }
}

/** Each guest is an object with a name. */
@Component({
  selector: 'app-guests-objects',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class GuestObjects extends GuestList<{ name: string }> {
  protected readonly model = signal({ guests: [{ name: 'Ada' }, { name: '' }, { name: 'Linus' }] });
  protected readonly newGuest = () => ({ name: '' });

  private readonly party = form(this.model, (path) => {
    applyEach(path.guests, (guest) => required(guest.name));
  });

  protected readonly boxes = computed(() => [...this.party.guests].map((guest) => guest.name));
}

/** Each guest is only the name. */
@Component({
  selector: 'app-guests-strings',
  imports: [FormField],
  template: VIEW,
  styleUrl: './field.css',
})
export class GuestStrings extends GuestList<string> {
  protected readonly model = signal({ guests: ['Ada', '', 'Linus'] });
  protected readonly newGuest = () => '';

  private readonly party = form(this.model, (path) => {
    applyEach(path.guests, (guest) => required(guest));
  });

  protected readonly boxes = computed(() => [...this.party.guests]);
}
