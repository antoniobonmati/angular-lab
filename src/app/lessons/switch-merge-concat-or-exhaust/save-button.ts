import { Component, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { exhaustMap, Subject, timer } from 'rxjs';

@Component({
  selector: 'app-save-button',
  template: `
    <button type="button" (click)="presses.next()">Save</button>
    <p role="status">{{ status() }}</p>
  `,
})
export class SaveButton {
  protected readonly presses = new Subject<void>();
  protected readonly status = signal('');
  private saved = 0;

  constructor() {
    this.presses
      .pipe(
        exhaustMap(() => {
          this.status.set('Saving…');
          // timer() stands for a request that takes a second.
          return timer(1000);
        }),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.saved++;
        this.status.set(`Saved ${this.saved} ${this.saved === 1 ? 'time' : 'times'}`);
      });
  }
}
