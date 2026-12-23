// The demo's clock, which never completes, and a panel that subscribes to it.
import { Component, DestroyRef, inject, input, OnInit, Service, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, map, Observable, Subject, takeUntil } from 'rxjs';

@Service()
export class Clock {
  /** How many subscriptions are open at this moment. */
  readonly listeners = signal(0);
  private readonly stopped = new Subject<void>();

  readonly seconds$ = new Observable<number>((subscriber) => {
    this.listeners.update((listeners) => listeners + 1);
    const ticking = interval(1000)
      .pipe(
        map((tick) => tick + 1),
        takeUntil(this.stopped),
      )
      .subscribe(subscriber);
    return () => {
      this.listeners.update((listeners) => listeners - 1);
      ticking.unsubscribe();
    };
  });

  constructor() {
    // The demo's own clean-up: what it leaks on purpose stops when the demo goes away.
    inject(DestroyRef).onDestroy(() => this.stopped.next());
  }
}

@Component({
  selector: 'app-panel',
  template: '<p>This panel has been open for <output>{{ seconds() }}</output> s.</p>',
  styleUrl: '../what-is-a-stream/demo-stream.css',
})
export class Panel implements OnInit {
  readonly endsWithPanel = input(false);

  protected readonly seconds = signal(0);
  private readonly clock = inject(Clock);
  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    const seconds$ = this.endsWithPanel()
      ? this.clock.seconds$.pipe(takeUntilDestroyed(this.destroyRef))
      : this.clock.seconds$;
    seconds$.subscribe((seconds) => this.seconds.set(seconds));
  }
}

@Component({
  selector: 'app-clock-panels',
  imports: [Panel],
  providers: [Clock],
  template: `
    <button
      type="button"
      class="btn panel-switch"
      [attr.aria-expanded]="open()"
      (click)="open.set(!open())"
    >
      {{ open() ? 'Close the panel' : 'Open the panel' }}
    </button>
    @if (open()) {
      <app-panel [endsWithPanel]="endsWithPanel()" />
    }
    <p>
      Subscriptions to the clock: <output class="listeners">{{ listeners() }}</output>
    </p>
  `,
  styleUrl: '../what-is-a-stream/demo-stream.css',
})
export class ClockPanels {
  readonly endsWithPanel = input(false);

  protected readonly open = signal(false);
  readonly listeners = inject(Clock).listeners;
}
