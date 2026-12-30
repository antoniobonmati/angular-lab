// The "Now build it" solution of "A conversation both ways".
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-try',
  template: `
    <p>readyState: {{ state() }}</p>
    <p>Closes: {{ closes() }}. Last code: {{ code() }}.</p>
    <ol>
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
})
export class Try {
  private readonly destroyRef = inject(DestroyRef);
  private open = true;
  private tries = 0;

  readonly state = signal('connecting');
  readonly closes = signal(0);
  readonly code = signal<number | null>(null);
  readonly log = signal<string[]>([]);

  constructor() {
    this.destroyRef.onDestroy(() => (this.open = false));
    this.connect();
  }

  private connect(): void {
    const socket = new WebSocket('ws://localhost:4301');
    this.note('opening');
    socket.onopen = () => {
      this.state.set('open');
      this.tries = 0;
    };
    socket.onclose = (event) => {
      this.state.set('closed');
      this.closes.update((closes) => closes + 1);
      this.code.set(event.code);
      if (!this.open) return;
      this.tries++;
      const wait = Math.min(1000 * 2 ** (this.tries - 1), 30_000) + Math.random();
      this.note(`trying again in ${Math.round(wait)} ms`);
      setTimeout(() => {
        if (this.open) this.connect();
      }, wait);
    };
  }

  private note(text: string): void {
    this.log.update((all) => [...all, text]);
  }
}
