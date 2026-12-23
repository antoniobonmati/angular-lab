import { Component, computed, resource, signal } from '@angular/core';

/** Stands in for a server: answers after some time, unless it is told to stop. */
function answerAfter(ms: number, answer: string, signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(answer), ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

@Component({
  selector: 'app-race',
  template: `
    <button type="button" (click)="wanted.set('Slow')">Slow</button>
    <button type="button" (click)="wanted.set('Fast')">Fast</button>
    <p role="status">{{ shown() }}</p>
    <p>Cancelled: {{ cancelled() }}</p>
  `,
})
export class Race {
  readonly wanted = signal<string | undefined>(undefined);
  readonly cancelled = signal(0);

  private readonly answer = resource({
    params: () => this.wanted(),
    loader: ({ params, abortSignal }) => {
      abortSignal.addEventListener('abort', () => this.cancelled.update((n) => n + 1));
      return answerAfter(params === 'Slow' ? 2000 : 300, params, abortSignal);
    },
  });

  protected readonly shown = computed(() => {
    if (this.answer.isLoading()) return 'Loading…';
    return this.answer.hasValue() ? `${this.answer.value()} answered.` : 'Press one.';
  });
}
