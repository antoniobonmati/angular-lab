// A counter that the server renders first, and an application of its own wakes later.
import { APP_ID, Component, signal } from '@angular/core';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';

@Component({
  selector: 'app-press-counter',
  template: `
    <p>
      Presses counted: <output>{{ presses() }}</output>
    </p>
    <button type="button" class="btn" (click)="press()">Press me</button>
  `,
})
export class PressCounter {
  protected readonly presses = signal(0);

  protected press(): void {
    this.presses.update((presses) => presses + 1);
  }
}

/** The providers of the counter's application, the same on the server and in the browser. */
export function counterProviders(replay: boolean) {
  return [
    // A second application on a page needs a name of its own.
    { provide: APP_ID, useValue: 'press-counter' },
    // Incremental hydration is on by default, and it brings event replay with it.
    replay ? provideClientHydration() : provideClientHydration(withNoIncrementalHydration()),
  ];
}
