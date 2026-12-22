import { DestroyRef, inject, Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class Ticker {
  readonly seconds = signal(0);

  constructor() {
    const id = setInterval(() => {
      this.seconds.update((seconds) => seconds + 1);
      console.log('tick');
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
