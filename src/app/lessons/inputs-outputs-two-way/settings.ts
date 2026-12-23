import { Component, signal } from '@angular/core';
import { Panel } from './panel';

@Component({
  selector: 'app-settings',
  imports: [Panel],
  template: `
    <app-panel [(open)]="open" (openChange)="count()" />
    <button type="button" class="close" (click)="open.set(false)">Close</button>
    <p>
      The panel is <span class="state">{{ open() ? 'open' : 'closed' }}</span>
    </p>
    <p>
      Changes made by the panel: <span class="count">{{ changes() }}</span>
    </p>
  `,
})
export class Settings {
  protected readonly open = signal(false);
  protected readonly changes = signal(0);

  protected count(): void {
    this.changes.update((changes) => changes + 1);
  }
}
