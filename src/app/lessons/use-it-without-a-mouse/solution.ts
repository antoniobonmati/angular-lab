import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-question',
  template: `
    <h3>
      <button
        type="button"
        aria-controls="answer"
        [attr.aria-expanded]="open()"
        (click)="open.set(!open())"
      >
        Can I return a book?
      </button>
    </h3>
    <p id="answer" [hidden]="!open()">Yes, within 30 days.</p>
  `,
})
export class Question {
  protected readonly open = signal(false);
}
