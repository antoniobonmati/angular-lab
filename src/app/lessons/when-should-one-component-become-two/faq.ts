import { Component } from '@angular/core';
import { FaqItem } from './faq-item';

@Component({
  selector: 'app-faq',
  imports: [FaqItem],
  template: `
    @for (entry of entries; track entry.question) {
      <app-faq-item [question]="entry.question" [answer]="entry.answer" />
    }
  `,
})
export class Faq {
  readonly entries = [
    { question: 'Is it free?', answer: 'Yes.' },
    { question: 'Do I need an account?', answer: 'No.' },
    { question: 'Does it work on a phone?', answer: 'Yes.' },
  ];
}
