import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Tickets } from './tickets';

@Component({
  selector: 'app-a-value-made-from-other-values',
  imports: [BuildIt, CodeSample, Experiment, Tickets],
  templateUrl: './a-value-made-from-other-values.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './a-value-made-from-other-values.css',
  ],
})
export class AValueMadeFromOtherValues {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly tickets = viewChild.required(Tickets);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** The euros on the "Plain field" line after the demo's press. */
  protected readonly shown = signal<number | null>(null);

  // tickets.ts, which the stage runs. The spec checks they are the same.
  protected readonly ticketsCode = `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-tickets',
  template: \`
    <button (click)="addTicket()" type="button" class="btn">One more ticket</button>
    <p>Tickets: {{ tickets() }}, at {{ price }} euros each</p>
    <p>Plain field: {{ plainTotal }} euros</p>
    <p>computed(): {{ total() }} euros</p>
  \`,
})
export class Tickets {
  readonly price = 5;
  readonly tickets = signal(2);
  readonly plainTotal = this.tickets() * this.price;
  readonly total = computed(() => this.tickets() * this.price);

  addTicket() {
    this.tickets.update((tickets) => tickets + 1);
  }
}`;

  // receipt.ts, rendered by the spec.
  protected readonly receiptCode = `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-receipt',
  template: '<p>{{ label() }}</p>',
})
export class Receipt {
  readonly tickets = signal(2);
  readonly total = computed(() => this.tickets() * 5);
  readonly label = computed(() => \`Pay \${this.total()} euros\`);
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly width = signal(2);
  protected readonly height = signal(3);
  protected readonly area = computed(() => this.width() * this.height());
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="width.set(width() + 1)">Wider</button>
<button type="button" (click)="height.set(height() + 1)">Taller</button>
<p>Area: {{ area() }}</p>`;

  constructor() {
    // Runs after Angular has drawn the new number of tickets.
    afterRenderEffect({
      read: () => {
        if (this.predicted() === null) return;
        this.tickets().tickets();
        const line = [...this.page().nativeElement.querySelectorAll('p')].find((p) =>
          p.textContent?.startsWith('Plain field'),
        );
        const euros = Number(line?.textContent?.replace(/\D/g, ''));
        this.shown.update((shown) => shown ?? euros);
      },
    });
  }

  protected run(): void {
    if (this.predicted() === null) {
      this.page().nativeElement.querySelector('button')?.click();
    }
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
