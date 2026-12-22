import { Service, signal } from '@angular/core';

@Service()
export class NotesStore {
  readonly notes = signal(['Water the plants']);

  add(): void {
    this.notes.update((notes) => [...notes, `Note ${notes.length + 1}`]);
  }
}
