import { Component, computed, linkedSignal, signal } from '@angular/core';

const SHIRTS = [
  ['S', 'M', 'L'],
  ['M', 'L', 'XL'],
];

@Component({
  selector: 'app-shirt',
  template: `
    <button type="button" class="next" (click)="next()">Next shirt</button>
    @for (size of sizes(); track size) {
      <button
        type="button"
        class="size"
        [attr.aria-pressed]="size === chosen()"
        (click)="chosen.set(size)"
      >
        {{ size }}
      </button>
    }
  `,
  styles: '[aria-pressed="true"] { font-weight: 700; text-decoration: underline; }',
})
export class Shirt {
  private readonly shirt = signal(0);
  readonly sizes = computed(() => SHIRTS[this.shirt() % SHIRTS.length]);
  readonly chosen = linkedSignal<string[], string>({
    source: this.sizes,
    computation: (sizes, previous) =>
      previous && sizes.includes(previous.value) ? previous.value : sizes[0],
  });

  next(): void {
    this.shirt.update((shirt) => shirt + 1);
  }
}
