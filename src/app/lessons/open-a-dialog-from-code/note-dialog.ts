// A dialog that no template writes: the lesson creates it from code.
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-note-dialog',
  template: `
    <dialog aria-label="Parcel note" (close)="closed.emit()">
      <p data-line>A line written in the template.</p>
      <p data-line>{{ title() }}</p>
      <p data-line>{{ detail }}</p>
      <form method="dialog">
        <button class="btn">Close</button>
      </form>
    </dialog>
  `,
  styleUrl: './note-dialog.css',
})
export class NoteDialog {
  readonly title = input('');
  readonly closed = output<void>();
  protected readonly detail = 'It arrives on Friday.';
}
