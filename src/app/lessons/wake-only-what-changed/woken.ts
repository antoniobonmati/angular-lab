// The cards that have been created in the browser. A card is created only when it wakes.
import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class Woken {
  readonly names = signal<readonly string[]>([]);

  add(name: string): void {
    this.names.update((names) => [...names, name]);
  }
}
