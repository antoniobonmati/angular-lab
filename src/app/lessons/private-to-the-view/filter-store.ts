import { Service, signal } from '@angular/core';

@Service()
export class FilterStore {
  readonly count = signal(0);

  add(): void {
    this.count.update((count) => count + 1);
  }
}
