import { computed, Service, signal } from '@angular/core';

@Service()
export class Basket {
  readonly fruits = signal<string[]>([]);
  readonly count = computed(() => this.fruits().length);

  add(fruit: string) {
    this.fruits.update((fruits) => [...fruits, fruit]);
  }
}
