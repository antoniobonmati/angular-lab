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
import { Order } from './order';

@Component({
  selector: 'app-one-of-these-options',
  imports: [BuildIt, CodeSample, Experiment, Order],
  templateUrl: './one-of-these-options.html',
  styleUrls: [
    '../../lesson/lesson.css',
    '../create-and-run-your-first-app/first-component.css',
    './one-of-these-options.css',
  ],
})
export class OneOfTheseOptions {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly order = viewChild(Order);
  private readonly page = viewChild.required<ElementRef<HTMLElement>>('page');

  protected readonly guess = signal<number | null>(null);
  /** The prediction of the last run; null before the first. */
  protected readonly predicted = signal<number | null>(null);
  /** Which of the three the page showed once the order was paid. */
  protected readonly shown = signal<number | null>(null);

  // What the build says, copied from a real run of "ng build". The spec checks that TypeScript
  // gives it for order.ts with this method.
  protected readonly typoCode = `pay() {
  this.status.set('payed');
}`;
  protected readonly message =
    "TS2345: Argument of type '\"payed\"' is not assignable to parameter of type 'Status'.";

  // order.ts, which the stage runs. The spec checks they are the same.
  protected readonly orderCode = `import { Component, signal } from '@angular/core';

type Status = 'draft' | 'sent' | 'paid';

@Component({
  selector: 'app-order',
  template: \`
    <button (click)="status.set('sent')" type="button" class="btn">Send</button>
    <button (click)="status.set('paid')" type="button" class="btn">Pay</button>
    @switch (status()) {
      @case ('draft') {
        <p>Not sent yet.</p>
      }
      @case ('sent') {
        <p>Waiting for payment.</p>
      }
    }
  \`,
})
export class Order {
  readonly status = signal<Status>('draft');
}`;

  // every-case.html, compiled and rendered by the spec.
  protected readonly everyCaseCode = `@let now = status();
@switch (now) {
  @case ('draft') {
    <p>Not sent yet.</p>
  }
  @case ('sent') {
    <p>Waiting for payment.</p>
  }
  @case ('paid') {
    <p>Paid. Thank you.</p>
  }
  @default never;
}`;

  // solution/app.ts and solution/app.html, run by build-it.spec.ts.
  protected readonly solutionClass = `import { Component, signal } from '@angular/core';

type Size = 'small' | 'large';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly size = signal<Size>('small');
}`;

  protected readonly solutionTemplate = `<button type="button" (click)="size.set('small')">Small</button>
<button type="button" (click)="size.set('large')">Large</button>
@switch (size()) {
  @case ('small') {
    <p>2 euros</p>
  }
  @case ('large') {
    <p>3 euros</p>
  }
}`;

  constructor() {
    // Presses the real Pay button, then reads the page once Angular has drawn it again.
    afterRenderEffect({
      read: () => {
        const order = this.order();
        if (!order || this.shown() !== null) return;
        const page = this.page().nativeElement;
        if (order.status() !== 'paid') {
          page.querySelector<HTMLButtonElement>('button:last-of-type')?.click();
        } else {
          this.shown.set(page.querySelector('app-order p') ? 1 : 2);
        }
      },
    });
  }

  protected run(): void {
    this.predicted.set(this.guess());
    this.progress.complete(this.slug());
  }
}
