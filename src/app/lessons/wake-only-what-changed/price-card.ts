// In a file of its own, so its code is downloaded only when a card wakes.
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Woken } from './woken';

@Component({
  selector: 'app-price-card',
  template: `
    <p>
      <b>{{ name() }}</b>: <span class="price">{{ price() }}</span> €
    </p>
    <button type="button" class="btn" (click)="choose()">Choose {{ name() }}</button>
    <p>
      Times chosen: <span class="chosen">{{ chosen() }}</span>
    </p>
  `,
})
export class PriceCard implements OnInit {
  readonly name = input.required<string>();
  readonly price = input.required<number>();

  private readonly woken = inject(Woken);
  protected readonly chosen = signal(0);

  ngOnInit(): void {
    this.woken.add(this.name());
  }

  protected choose(): void {
    this.chosen.update((chosen) => chosen + 1);
  }
}
