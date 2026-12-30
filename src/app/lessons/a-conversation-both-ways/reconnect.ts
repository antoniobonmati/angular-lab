// The "Now build it" solution of "A conversation both ways".
import { Component, DestroyRef, inject, signal } from '@angular/core';

@Component({
  selector: 'app-try',
  template: `
    <p>The line is {{ state() }}. Last close code: {{ code() ?? 'none' }}.</p>
    <button type="button" [disabled]="state() !== 'open'" (click)="send()">Send hello</button>
    <ol>
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
})
export class Try {
  private socket?: WebSocket;
  private timer?: ReturnType<typeof setTimeout>;
  private tries = 0;
  private stopped = false;

  protected readonly state = signal<'connecting' | 'open' | 'closed'>('connecting');
  protected readonly code = signal<number | null>(null);
  protected readonly log = signal<readonly string[]>([]);

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.stopped = true;
      clearTimeout(this.timer);
      this.socket?.close();
    });
    this.connect();
  }

  protected send(): void {
    this.socket?.send('hello from the page');
  }

  private connect(): void {
    this.state.set('connecting');
    const socket = new WebSocket('ws://localhost:4301');
    this.socket = socket;
    socket.onopen = () => {
      this.tries = 0; // a good line starts the waits again
      this.state.set('open');
      this.note('connected');
    };
    socket.onmessage = (event) => this.note(`received: ${event.data}`);
    socket.onclose = (event) => {
      if (this.stopped) return;
      this.state.set('closed');
      this.code.set(event.code);
      // 1, 2, 4 ... seconds, at most 30, plus up to one more.
      const wait = Math.min(1000 * 2 ** this.tries++, 30_000) + Math.random() * 1000;
      const seconds = (wait / 1000).toFixed(1);
      this.note(`closed (code ${event.code}), trying again in ${seconds} s`);
      this.timer = setTimeout(() => this.connect(), wait);
    };
  }

  private note(text: string): void {
    this.log.update((all) => [...all, text]);
  }
}

@Component({
  selector: 'app-chat',
  imports: [Try],
  template: `
    <button type="button" (click)="shown.set(!shown())">{{ shown() ? 'Remove' : 'Add' }}</button>
    @if (shown()) {
      <app-try />
    }
  `,
})
export class Chat {
  protected readonly shown = signal(true);
}
