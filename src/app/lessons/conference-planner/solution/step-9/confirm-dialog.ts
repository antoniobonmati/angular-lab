import { afterNextRender, Component, ElementRef, input, output, viewChild } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog
      #dialog
      aria-labelledby="confirm-question"
      (close)="answered.emit(dialog.returnValue === 'yes')"
    >
      <p id="confirm-question">{{ question() }}</p>
      <form method="dialog">
        <button value="no">Keep them</button>
        <button value="yes">Remove all</button>
      </form>
    </dialog>
  `,
  styles:
    'p { margin-bottom: 12px; } button { margin-right: 8px; font: inherit; min-height: 44px; }',
})
export class ConfirmDialog {
  readonly question = input.required<string>();
  /** True for “Remove all”. Escape closes without a button's value, which keeps them. */
  readonly answered = output<boolean>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }
}
