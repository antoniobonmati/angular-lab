import {
  ChangeDetectorRef,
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
import { OrdersInRows, OrdersTogether } from './orders';

@Component({
  selector: 'app-when-should-one-component-become-two',
  imports: [BuildIt, CodeSample, Experiment, OrdersInRows, OrdersTogether],
  templateUrl: './when-should-one-component-become-two.html',
  styleUrls: ['../../lesson/lesson.css', './when-should-one-component-become-two.css'],
})
export class WhenShouldOneComponentBecomeTwo {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly split = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setSplit(split: boolean): void {
    this.split.set(split);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new list, drawn at once, so that the page can press its first button and count.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelector('button')!.click();
    this.view.detectChanges();
    this.result.set({ guess, count: demo.querySelectorAll('.details').length });
    this.progress.complete(this.slug());
  }

  protected readonly togetherCode = `@Component({
  selector: 'app-orders',
  template: \`
    @for (order of orders; track order.id) {
      <b>Order {{ order.id }}</b>
      <button type="button" (click)="open.set(!open())">Details</button>
      @if (open()) {
        <p>{{ order.details }}</p>
      }
    }
  \`,
})
export class Orders {
  readonly orders = ORDERS;
  // One signal for the whole list.
  readonly open = signal(false);
}`;

  protected readonly rowsCode = `@Component({
  selector: 'app-order-row',
  template: \`
    <b>Order {{ order().id }}</b>
    <button type="button" (click)="open.set(!open())">Details</button>
    @if (open()) {
      <p>{{ order().details }}</p>
    }
  \`,
})
export class OrderRow {
  readonly order = input.required<Order>();
  // One signal for each row.
  readonly open = signal(false);
}

// In the list's template:
@for (order of orders; track order.id) {
  <app-order-row [order]="order" />
}`;

  protected readonly openIdCode = `readonly openId = signal<number | null>(null);

// In the template:
@if (openId() === order.id) { … }`;

  // The "Now build it" solution: the source of faq-item.ts and faq.ts. build-it.spec.ts runs
  // those files and checks that this is the same code.
  protected readonly itemCode = `@Component({
  selector: 'app-faq-item',
  template: \`
    <h3>{{ question() }}</h3>
    <button type="button" [attr.aria-expanded]="open()" (click)="open.set(!open())">
      Show answer
    </button>
    @if (open()) {
      <p>{{ answer() }}</p>
    }
  \`,
})
export class FaqItem {
  readonly question = input.required<string>();
  readonly answer = input.required<string>();
  readonly open = signal(false);
}`;

  protected readonly faqCode = `@Component({
  selector: 'app-faq',
  imports: [FaqItem],
  template: \`
    @for (entry of entries; track entry.question) {
      <app-faq-item [question]="entry.question" [answer]="entry.answer" />
    }
  \`,
})
export class Faq {
  readonly entries = [
    { question: 'Is it free?', answer: 'Yes.' },
    { question: 'Do I need an account?', answer: 'No.' },
    { question: 'Does it work on a phone?', answer: 'Yes.' },
  ];
}`;
}
