import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-draft-page',
  imports: [RouterLink],
  template: `
    <label>
      Letter
      <textarea #text [value]="draft()" (input)="draft.set(text.value)"></textarea>
    </label>
    <button type="button" (click)="save()">Save</button>
    <a routerLink="/">Home</a>
  `,
})
export class DraftPage {
  private readonly saved = signal('');
  readonly draft = signal('');

  save(): void {
    this.saved.set(this.draft());
  }

  canLeave(): boolean {
    return this.draft() === this.saved() || confirm('Leave without saving?');
  }
}
