import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';

@Component({
  selector: 'app-shopping-list',
  template: `
    <h3 #title tabindex="-1">Shopping</h3>
    <ul>
      @for (item of items(); track item) {
        <li>
          {{ item }}
          <button type="button" #remove [attr.aria-label]="'Delete ' + item" (click)="delete(item)">
            Delete
          </button>
        </li>
      }
    </ul>
    <p role="status">{{ status() }}</p>
  `,
})
export class ShoppingList {
  protected readonly items = signal(['Milk', 'Rice', 'Soap']);
  protected readonly status = signal('');
  private readonly title = viewChild.required<ElementRef<HTMLElement>>('title');
  private readonly buttons = viewChildren<ElementRef<HTMLButtonElement>>('remove');
  private readonly injector = inject(Injector);

  protected delete(item: string): void {
    const index = this.items().indexOf(item);
    this.items.update((items) => items.filter((other) => other !== item));
    this.status.set(`Deleted ${item}.`);

    afterNextRender(
      () => {
        // The one now in its place, or the one before, or the heading.
        const next = this.buttons()[index] ?? this.buttons().at(-1) ?? this.title();
        next.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }
}
