import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-save-status',
  template: `<p>{{ status() }}</p>`,
})
export class SaveStatus {
  protected readonly status = signal('Saving…');

  constructor() {
    // Stands for the server's answer, one second later.
    setTimeout(() => this.status.set('Saved'), 1000);
  }
}
