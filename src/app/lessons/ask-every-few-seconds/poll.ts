// The "Now build it" solution of "Ask again every few seconds".
import { Component, DestroyRef, inject, Service, signal } from '@angular/core';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A stand-in sensor. Each answer takes 300 ms, and the value changes three times. */
@Service()
export class Sensor {
  private readonly started = Date.now();
  readonly asked = signal(0);

  async ask(): Promise<string> {
    this.asked.update((count) => count + 1);
    await pause(300);
    const at = Date.now() - this.started;
    if (at >= 2500) return 'cold';
    if (at >= 1700) return 'hot';
    if (at >= 900) return 'warm';
    return 'cool';
  }
}

@Component({
  selector: 'app-room',
  template: '<p>The sensor says: {{ shown() }}</p>',
})
export class Room {
  private readonly sensor = inject(Sensor);
  private open = true;

  protected readonly shown = signal('…');

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.open = false));
    this.follow();
  }

  private async follow(): Promise<void> {
    while (this.open) {
      try {
        const value = await this.sensor.ask();
        this.shown.set(value);
      } catch {
        // A failed ask must not end the loop: the next one tries again.
      }
      await pause(700); // the wait starts after the answer, so asks never overlap
    }
  }
}

@Component({
  selector: 'app-house',
  imports: [Room],
  template: `
    <button type="button" (click)="inside.set(!inside())">
      {{ inside() ? 'Leave the room' : 'Go back in' }}
    </button>
    @if (inside()) {
      <app-room />
    }
    <p>Asks so far: {{ sensor.asked() }}</p>
  `,
})
export class House {
  protected readonly sensor = inject(Sensor);
  protected readonly inside = signal(true);
}
