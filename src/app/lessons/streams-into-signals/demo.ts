// A stream into a signal and back into a stream. Each end notes what it gets.
import { Component, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

const add = (list: readonly number[], value: number) => [...list, value];
const listed = (list: readonly number[]) => (list.length ? list.join(', ') : 'nothing');

@Component({
  selector: 'app-numbers',
  template: `
    <dl>
      <dt>A subscriber of the stream got</dt>
      <dd>{{ listed(direct()) }}</dd>
      <dt><code>latest()</code>, the signal, reads</dt>
      <dd>{{ latest() }}</dd>
      <dt>A subscriber of <code>toObservable(latest)</code> got</dt>
      <dd>{{ listed(last()) }}</dd>
    </dl>
  `,
  styleUrl: './numbers.css',
})
export class Numbers {
  protected readonly listed = listed;

  readonly stream = new Subject<number>();
  readonly latest = toSignal(this.stream, { initialValue: 0 });
  readonly direct = signal<readonly number[]>([]);
  readonly last = signal<readonly number[]>([]);

  constructor() {
    this.stream
      .pipe(takeUntilDestroyed())
      .subscribe((value) => this.direct.update((all) => add(all, value)));
    toObservable(this.latest)
      .pipe(takeUntilDestroyed())
      .subscribe((value) => this.last.update((all) => add(all, value)));
  }
}
