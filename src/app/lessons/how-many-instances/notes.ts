import { Component, inject } from '@angular/core';
import { NotesStore } from './notes-store';

@Component({
  selector: 'app-notes',
  providers: [NotesStore],
  template: `
    <ul>
      @for (note of store.notes(); track note) {
        <li>{{ note }}</li>
      }
    </ul>
    <button type="button" (click)="store.add()">Add note</button>
  `,
})
export class Notes {
  readonly store = inject(NotesStore);
}
