import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { LogLine, RunLog } from '../event-loop-what-runs-first/run-log';
import { record, saveNothing, saveTimer } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-what-await-really-does',
  imports: [BuildIt, CodeSample, Experiment, InDepth, RunLog],
  templateUrl: './what-await-really-does.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhatAwaitReallyDoes {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private destroyed = false;
  /** A new number drops the run before it. */
  private round = 0;

  protected readonly timer = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly lines = signal<readonly LogLine[]>([]);
  protected readonly result = signal<{ guess: number; position: number; timer: boolean } | null>(
    null,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destroyed = true));
  }

  protected setTimer(timer: boolean): void {
    this.round++;
    this.timer.set(timer);
    this.guess.set(null);
    this.lines.set([]);
    this.result.set(null);
  }

  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.progress.complete(this.slug());
    const round = ++this.round;
    const timer = this.timer();
    const recorded = await record(timer ? saveTimer : saveNothing);
    if (this.destroyed || this.round !== round) return;
    this.lines.set(
      recorded.map((text) => ({
        text,
        ran: text === 'then' || text === 'after await' ? 'microtask' : 'the script, a task',
      })),
    );
    this.result.set({ guess, position: recorded.indexOf('after await') + 1, timer });
  }

  protected saveCode(timer: boolean): string {
    return `async function save(log) {
  log('save starts');
  ${timer ? 'await new Promise((resolve) => setTimeout(resolve));' : 'await null;'}
  log('after await');
}

log('before');
save(log);
Promise.resolve().then(() => log('then'));
log('after');`;
  }

  // The "Now build it" solution: the source of save-button.ts. build-it.spec.ts runs that file
  // and checks that this is the same code.
  protected readonly buttonCode = `@Component({
  selector: 'app-save-button',
  template: \`
    <button type="button" (click)="save()">{{ saving() ? 'Saving…' : 'Save' }}</button>
    <p>Saved {{ saved() }} times</p>
  \`,
})
export class SaveButton {
  readonly saving = signal(false);
  readonly saved = signal(0);

  async save(): Promise<void> {
    if (this.saving()) return;
    // Before the first await: this runs during the call, so a second call sees it.
    this.saving.set(true);
    // Stands in for a request to your server.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    this.saved.update((saved) => saved + 1);
    this.saving.set(false);
  }
}`;
}
