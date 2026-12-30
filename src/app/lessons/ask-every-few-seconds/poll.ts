// The "Now build it" solution of "Ask again every few seconds".
import { Component, DestroyRef, inject, signal } from '@angular/core';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** A stand-in sensor. Each answer takes 300 ms, and the value changes three times. */
export class Sensor {
  private readonly started = Date.now();

  async ask(): Promise<string> {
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
  template: `
    <p>The sensor says: {{ shown() }}</p>
    <p>Asked {{ asks() }} times.</p>
  `,
})
export class Room {
  private readonly sensor = new Sensor();
  private readonly destroyRef = inject(DestroyRef);
  private open = true;
  private readonly every = 700;

  readonly shown = signal('…');
  readonly asks = signal(0);

  constructor() {
    this.destroyRef.onDestroy(() => (this.open = false));
    this.follow();
  }

  private async follow(): Promise<void> {
    while (this.open) {
      const value = await this.sensor.ask();
      if (!this.open) return;
      this.asks.update((asks) => asks + 1);
      this.shown.set(value);
      await pause(this.every); // the wait starts after the answer, so asks never overlap
    }
  }
}
