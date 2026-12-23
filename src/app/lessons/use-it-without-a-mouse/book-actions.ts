// The demo's three actions on a book, made of divs or of real buttons. They look the same.
import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-book-actions',
  template: `
    <p class="book">Dracula, by Bram Stoker</p>
    <div class="actions">
      @for (action of actions; track action) {
        @if (buttons()) {
          <button type="button" class="action" (click)="pressed.set(action)">{{ action }}</button>
        } @else {
          <!-- Wrong on purpose: this is the problem the lesson shows. -->
          <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
          <div class="action" (click)="pressed.set(action)">{{ action }}</div>
        }
      }
    </div>
    <p role="status">
      {{ pressed() ? 'You pressed ' + pressed() + '.' : 'Nothing pressed yet.' }}
    </p>
  `,
  styles: `
    :host {
      display: grid;
      gap: 12px;
    }

    .book {
      font-weight: 700;
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .action {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding: 8px 18px;
      border: 2px solid var(--control);
      border-radius: 10px;
      background: var(--paper);
      color: var(--ink);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }
  `,
})
export class BookActions {
  readonly buttons = input(false);
  protected readonly actions = ['Read', 'Share', 'Remove'];
  protected readonly pressed = signal('');
}
