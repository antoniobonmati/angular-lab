import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-save-button',
  template: `
    <button type="button" (click)="save()">{{ saving() ? 'Saving…' : 'Save' }}</button>
    <p>Saved {{ saved() }} times</p>
  `,
})
export class SaveButton {
  readonly saving = signal(false);
  readonly saved = signal(0);

  async save(): Promise<void> {
    if (this.saving()) return;
    // Before the first await: this runs during the call, so a second call sees it.
    this.saving.set(true);
    // Stands in for a request to your server.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    this.saved.update((saved) => saved + 1);
    this.saving.set(false);
  }
}
