import { Component, inject, signal } from '@angular/core';
import { Confirm } from './confirm';

@Component({
  selector: 'app-delete-button',
  template: `
    <button type="button" (click)="remove()">Delete</button>
    <p role="status">{{ outcome() }}</p>
  `,
})
export class DeleteButton {
  private readonly confirm = inject(Confirm);
  protected readonly outcome = signal('');

  protected async remove(): Promise<void> {
    const yes = await this.confirm.ask('Delete it?');
    this.outcome.set(yes ? 'Deleted' : 'Kept');
  }
}
