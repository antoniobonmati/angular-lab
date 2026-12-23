import {
  afterNextRender,
  ApplicationRef,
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
import { BookAdmin } from './book-admin';

@Component({
  selector: 'app-create-edit-delete',
  imports: [BookAdmin, BuildIt, CodeSample, Experiment],
  templateUrl: './create-edit-delete.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class CreateEditDelete {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required(BookAdmin);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('demo');

  /** The demo asks for its books, so it is only drawn in the browser. */
  protected readonly ready = signal(false);
  protected readonly reloads = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo, with a new server. */
  protected readonly round = signal(0);

  constructor() {
    afterNextRender(() => this.ready.set(true));
  }

  protected setReloads(reloads: boolean): void {
    this.reloads.set(reloads);
    this.guess.set(null);
    this.result.set(null);
    this.round.update((round) => round + 1);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.result.set(null);
    this.round.update((round) => round + 1);
    const round = this.round();
    this.view.detectChanges();
    // Wait for the list to load, save a book, and wait for what that sets off.
    await this.app.whenStable();
    if (round !== this.round()) return;
    const stage = this.stage().nativeElement;
    stage.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await Promise.all(this.demo().requests);
    await this.app.whenStable();
    if (round !== this.round()) return;
    this.view.detectChanges();
    this.result.set({ guess, count: stage.querySelectorAll('li').length });
    this.progress.complete(this.slug());
  }

  protected readonly staleCode = `protected readonly books = httpResource<Book[]>(() => '/api/books', {
  defaultValue: [],
});

protected add(title: string): void {
  const book = { title, author: 'Unknown', read: false };
  this.http.post('/api/books', book).subscribe();
}`;

  protected readonly reloadCode = `protected add(title: string): void {
  const book = { title, author: 'Unknown', read: false };
  this.http.post('/api/books', book).subscribe(() => this.books.reload());
}`;

  protected readonly verbsCode = `// Create: the server picks the id.
this.http.post('/api/books', { title, author, read: false });
// Edit: send the whole book back.
this.http.put(\`/api/books/\${book.id}\`, { ...book, title });
// Delete.
this.http.delete(\`/api/books/\${book.id}\`);

// Each of them, followed by:
request.subscribe({
  next: () => this.books.reload(),
  error: () => this.error.set('That did not work. Nothing was changed.'),
});`;

  protected readonly localCode = `this.http.post<Book>('/api/books', book).subscribe((saved) =>
  this.books.value.update((books) => [...books, saved]),
);`;

  // The "Now build it" solution: the source of solution/notes.ts, which build-it.spec.ts runs.
  protected readonly solutionCode = `import { Component, inject, resource, Service } from '@angular/core';

const moment = () => new Promise((resolve) => setTimeout(resolve, 300));

// Stands for your server: it keeps the notes, and answers a moment later.
@Service()
export class NotesServer {
  private notes = [{ id: 1, text: 'Buy milk' }];
  private lastId = 1;

  async list() {
    await moment();
    return this.notes.map((note) => ({ ...note }));
  }

  async create(text: string) {
    await moment();
    this.notes = [...this.notes, { id: ++this.lastId, text }];
  }

  async update(id: number, text: string) {
    await moment();
    this.notes = this.notes.map((note) => (note.id === id ? { id, text } : note));
  }

  async remove(id: number) {
    await moment();
    this.notes = this.notes.filter((note) => note.id !== id);
  }
}

@Component({
  selector: 'app-notes',
  template: \`
    <input #text aria-label="New note" />
    <button type="button" class="add" (click)="add(text.value)">Add</button>
    <ul>
      @for (note of notes.value(); track note.id) {
        <li>
          <input #edit [value]="note.text" [attr.aria-label]="'Note ' + note.id" />
          <button
            type="button"
            [attr.aria-label]="'Save note ' + note.id"
            (click)="rename(note.id, edit.value)"
          >
            Save
          </button>
          <button
            type="button"
            [attr.aria-label]="'Delete note ' + note.id"
            (click)="remove(note.id)"
          >
            Delete
          </button>
        </li>
      }
    </ul>
  \`,
})
export class Notes {
  private readonly server = inject(NotesServer);
  protected readonly notes = resource({ loader: () => this.server.list(), defaultValue: [] });

  protected async add(text: string) {
    await this.server.create(text);
    this.notes.reload();
  }

  protected async rename(id: number, text: string) {
    await this.server.update(id, text);
    this.notes.reload();
  }

  protected async remove(id: number) {
    await this.server.remove(id);
    this.notes.reload();
  }
}`;
}
