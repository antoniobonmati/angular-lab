// Four cards. Each gets its news from a timer and writes it down in a different way.
import { ChangeDetectorRef, Component, inject, NgZone, signal } from '@angular/core';

const WAITING = 'On its way';
const ARRIVED = 'Delivered';

/** Runs `update` from a timer a moment later, and resolves once it has run. */
function later(update: () => void): Promise<void> {
  return new Promise((resolve) =>
    setTimeout(() => {
      update();
      resolve();
    }, 100),
  );
}

@Component({
  selector: 'app-plain-card',
  template: `
    <p><b>A plain field</b></p>
    <p>
      Order: <output>{{ status }}</output>
    </p>
    <button type="button" class="btn" (click)="look()">Look</button>
  `,
  styleUrl: './card.css',
})
export class PlainCard {
  readonly title = 'A plain field';
  status = WAITING;

  deliver(): Promise<void> {
    return later(() => (this.status = ARRIVED));
  }

  protected look(): void {
    // On purpose: the button has a listener, and the listener changes nothing.
  }
}

@Component({
  selector: 'app-zone-card',
  template: `
    <p><b>NgZone.run()</b></p>
    <p>
      Order: <output>{{ status }}</output>
    </p>
    <button type="button" class="btn" (click)="look()">Look</button>
  `,
  styleUrl: './card.css',
})
export class ZoneCard {
  private readonly zone = inject(NgZone);
  readonly title = 'NgZone.run()';
  status = WAITING;

  deliver(): Promise<void> {
    return later(() => this.zone.run(() => (this.status = ARRIVED)));
  }

  protected look(): void {
    // Changes nothing, on purpose.
  }
}

@Component({
  selector: 'app-mark-card',
  template: `
    <p><b>markForCheck()</b></p>
    <p>
      Order: <output>{{ status }}</output>
    </p>
    <button type="button" class="btn" (click)="look()">Look</button>
  `,
  styleUrl: './card.css',
})
export class MarkCard {
  private readonly view = inject(ChangeDetectorRef);
  readonly title = 'markForCheck()';
  status = WAITING;

  deliver(): Promise<void> {
    return later(() => {
      this.status = ARRIVED;
      this.view.markForCheck();
    });
  }

  protected look(): void {
    // Changes nothing, on purpose.
  }
}

@Component({
  selector: 'app-signal-card',
  template: `
    <p><b>A signal</b></p>
    <p>
      Order: <output>{{ news() }}</output>
    </p>
    <button type="button" class="btn" (click)="look()">Look</button>
  `,
  styleUrl: './card.css',
})
export class SignalCard {
  readonly title = 'A signal';
  protected readonly news = signal(WAITING);

  get status(): string {
    return this.news();
  }

  deliver(): Promise<void> {
    return later(() => this.news.set(ARRIVED));
  }

  protected look(): void {
    // Changes nothing, on purpose.
  }
}
