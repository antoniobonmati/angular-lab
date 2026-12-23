import { computed, Service, signal } from '@angular/core';

/** The talks the visitor means to see. Nothing provides it unless you say where. */
@Service({ autoProvided: false })
export class PlannerStore {
  private readonly ids = signal<number[]>([]);
  readonly count = computed(() => this.ids().length);

  has(id: number) {
    return this.ids().includes(id);
  }

  toggle(id: number) {
    this.ids.update((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );
  }

  clear() {
    this.ids.set([]);
  }
}
