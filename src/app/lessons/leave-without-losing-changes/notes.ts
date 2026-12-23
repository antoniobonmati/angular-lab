// The demo's notes app, with a note that can be left at any time and one that asks first.
import { Component, inject, linkedSignal, Service, signal } from '@angular/core';
import { RouterLink, Routes } from '@angular/router';

/** The saved note. */
@Service()
class Notes {
  readonly shopping = signal('Milk');
}

@Component({
  selector: 'app-notes-list',
  imports: [RouterLink],
  template: `
    <ul>
      <li>
        <button type="button" class="link" data-go="shopping" routerLink="/shopping">
          Shopping list
        </button>
      </li>
    </ul>
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class NotesList {}

@Component({
  selector: 'app-note-page',
  imports: [RouterLink],
  template: `
    <label>
      Shopping list, one thing on each line
      <textarea #text rows="4" [value]="draft()" (input)="draft.set(text.value)"></textarea>
    </label>
    <div class="choices">
      <button type="button" class="btn save" (click)="save()">Save</button>
      <button type="button" class="btn choice" data-go="notes" routerLink="/notes">
        All notes
      </button>
    </div>
    @if (asking()) {
      <div class="question">
        <p role="alert"><b>Leave without saving?</b></p>
        <div class="choices">
          <button type="button" class="btn stay" (click)="answer(false)">Stay</button>
          <button type="button" class="btn choice leave" (click)="answer(true)">Leave</button>
        </div>
      </div>
    }
  `,
  styleUrl: '../keep-filters-in-the-url/demo-page.css',
})
class NotePage {
  private readonly notes = inject(Notes);
  protected readonly draft = linkedSignal(() => this.notes.shopping());
  /** Answers the guard, while it waits. */
  protected readonly asking = signal<((leave: boolean) => void) | null>(null);

  protected save(): void {
    this.notes.shopping.set(this.draft());
  }

  canLeave(): boolean | Promise<boolean> {
    if (this.draft() === this.notes.shopping()) return true;
    return new Promise((resolve) => this.asking.set(resolve));
  }

  protected answer(leave: boolean): void {
    this.asking()?.(leave);
    this.asking.set(null);
  }
}

const routes = (note: Routes[number]): Routes => [
  { path: '', redirectTo: 'shopping', pathMatch: 'full' },
  { path: 'notes', component: NotesList },
  note,
];

export const OPEN_ROUTES = routes({ path: 'shopping', component: NotePage });

export const GUARDED_ROUTES = routes({
  path: 'shopping',
  component: NotePage,
  canDeactivate: [(page: NotePage) => page.canLeave()],
});
