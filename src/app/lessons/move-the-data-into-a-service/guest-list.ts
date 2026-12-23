import { Service, signal } from '@angular/core';

@Service()
export class GuestList {
  readonly names = signal(['Ana', 'Ben']);

  add() {
    this.names.update((names) => [...names, `Guest ${names.length + 1}`]);
  }
}
