import { Component, effect, signal } from '@angular/core';

@Component({
  selector: 'app-note',
  template: `
    <label for="note">Note</label>
    <textarea id="note" [value]="text()" (input)="type($event)"></textarea>
    <p>Edits: {{ edits() }}</p>
  `,
})
export class Note {
  readonly text = signal(localStorage.getItem('note') ?? '');
  readonly edits = signal(0);

  constructor() {
    // Keeps something outside Angular equal to the state. That is what an effect is for.
    effect(() => localStorage.setItem('note', this.text()));
  }

  type(event: Event): void {
    this.text.set((event.target as HTMLTextAreaElement).value);
    // Something that happened once per edit belongs to the edit.
    this.edits.update((edits) => edits + 1);
  }
}
