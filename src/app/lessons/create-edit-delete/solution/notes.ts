import { Component, inject, resource, Service } from '@angular/core';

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
  template: `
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
  `,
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
}
