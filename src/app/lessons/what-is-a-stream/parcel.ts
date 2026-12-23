// The demo's delivery: a courier that sends three updates, and a page that waits for them.
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, firstValueFrom, interval, map, Subject, take, tap } from 'rxjs';

const UPDATES = ['Packed', 'On the way', 'Delivered'];

@Component({
  selector: 'app-parcel',
  template: `
    <p>
      The courier has sent <output>{{ sent() }}</output> updates.
    </p>
    <p id="screen">On your screen:</p>
    <ol aria-labelledby="screen">
      @for (update of shown(); track update) {
        <li>{{ update }}</li>
      }
    </ol>
  `,
  styleUrl: './demo-stream.css',
})
export class Parcel {
  readonly shown = signal<readonly string[]>([]);
  protected readonly sent = signal(0);
  private readonly destroyRef = inject(DestroyRef);

  /** Follows one delivery. Resolves when the courier has nothing more to send. */
  follow(subscribe: boolean): Promise<void> {
    const courier = new Subject<string>();
    if (subscribe) {
      courier.subscribe((update) => this.shown.update((shown) => [...shown, update]));
    } else {
      // The default only matters if the demo is closed before the first update.
      firstValueFrom(courier, { defaultValue: '' }).then((update) => this.shown.set([update]));
    }
    return new Promise((done) => {
      interval(400)
        .pipe(
          take(UPDATES.length),
          map((index) => UPDATES[index]),
          tap(() => this.sent.update((sent) => sent + 1)),
          takeUntilDestroyed(this.destroyRef),
          finalize(done),
        )
        .subscribe(courier);
    });
  }
}
