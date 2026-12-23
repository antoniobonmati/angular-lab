import { Component, signal } from '@angular/core';

const PIECES = 20;

/** Stands in for heavy work: computes for this many milliseconds. */
function work(ms: number): void {
  const end = performance.now() + ms;
  while (performance.now() < end);
}

@Component({
  selector: 'app-crunch',
  template: `
    <button type="button" [disabled]="running()" (click)="start()">Start</button>
    <button type="button" (click)="clicks.update(add)">Clicked {{ clicks() }} times</button>
    <p role="status">Done {{ done() }} of 20</p>
  `,
})
export class Crunch {
  readonly running = signal(false);
  readonly done = signal(0);
  readonly clicks = signal(0);
  protected readonly add = (count: number) => count + 1;

  async start(): Promise<void> {
    this.running.set(true);
    for (let piece = 1; piece <= PIECES; piece++) {
      work(50);
      this.done.set(piece);
      // Ends this task: Angular can render, and a click can be handled.
      await new Promise((resolve) => setTimeout(resolve));
    }
    this.running.set(false);
  }
}
