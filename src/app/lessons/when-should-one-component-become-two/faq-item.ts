import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-faq-item',
  template: `
    <h3>{{ question() }}</h3>
    <button type="button" [attr.aria-expanded]="open()" (click)="open.set(!open())">
      Show answer
    </button>
    @if (open()) {
      <p>{{ answer() }}</p>
    }
  `,
})
export class FaqItem {
  readonly question = input.required<string>();
  readonly answer = input.required<string>();
  readonly open = signal(false);
}
