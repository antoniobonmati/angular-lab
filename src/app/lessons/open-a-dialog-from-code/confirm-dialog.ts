import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog aria-labelledby="confirm-message" (close)="answer($event)">
      <p id="confirm-message">{{ message() }}</p>
      <form method="dialog">
        <button value="no">No</button>
        <button value="yes">Yes</button>
      </form>
    </dialog>
  `,
})
export class ConfirmDialog {
  readonly message = input.required<string>();
  readonly answered = output<boolean>();

  protected answer(event: Event): void {
    // Escape closes without the value of a button, which is a No too.
    this.answered.emit((event.target as HTMLDialogElement).returnValue === 'yes');
  }
}
