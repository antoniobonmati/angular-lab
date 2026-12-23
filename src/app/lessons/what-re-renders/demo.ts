// A shop of four components. Each template notes that it ran.
import { Component, inject, Service, signal } from '@angular/core';

export const TEMPLATES = ['Shop', 'Aisle', 'Shelf', 'Till'] as const;

/** The templates that ran. A set, so the second pass of development mode does not count twice. */
@Service({ autoProvided: false })
export class RenderLog {
  readonly ran = new Set<string>();

  note(name: (typeof TEMPLATES)[number]): string {
    this.ran.add(name);
    return '';
  }
}

@Service({ autoProvided: false })
export class Stock {
  readonly jars = signal(12);
}

@Component({
  selector: 'app-shelf',
  template: `
    {{ log.note('Shelf') }}
    <p>
      Shelf: <output>{{ stock.jars() }}</output> jars of jam
    </p>
    <button type="button" class="btn" (click)="nothing()">Do nothing</button>
  `,
  styleUrl: './box.css',
})
export class Shelf {
  protected readonly log = inject(RenderLog);
  protected readonly stock = inject(Stock);

  protected nothing(): void {
    // On purpose: the button has a handler, and the handler changes nothing.
  }
}

@Component({
  selector: 'app-till',
  template: `{{ log.note('Till') }}
    <p>Till</p>`,
  styleUrl: './box.css',
})
export class Till {
  protected readonly log = inject(RenderLog);
}

@Component({
  selector: 'app-aisle',
  imports: [Shelf],
  template: `{{ log.note('Aisle') }}
    <p>Aisle</p>
    <app-shelf />`,
  styleUrl: './box.css',
})
export class Aisle {
  protected readonly log = inject(RenderLog);
}

@Component({
  selector: 'app-shop',
  imports: [Aisle, Till],
  template: `{{ log.note('Shop') }}
    <p>Shop</p>
    <app-aisle />
    <app-till />`,
  styleUrl: './box.css',
})
export class Shop {
  protected readonly log = inject(RenderLog);
}
