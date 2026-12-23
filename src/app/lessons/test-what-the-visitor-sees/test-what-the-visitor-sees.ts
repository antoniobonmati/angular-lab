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
import { Basket, BrokenBasket } from './basket';
import { looksAtTheScreen, looksInside } from './checks';

interface Outcome {
  readonly name: string;
  readonly passes: boolean;
}

@Component({
  selector: 'app-test-what-the-visitor-sees',
  imports: [Basket, BrokenBasket, BuildIt, CodeSample, Experiment],
  templateUrl: './test-what-the-visitor-sees.html',
  styleUrls: ['../../lesson/lesson.css', './test-what-the-visitor-sees.css'],
})
export class TestWhatTheVisitorSees {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly right = viewChild.required<Basket>('right');
  private readonly broken = viewChild.required<BrokenBasket>('broken');
  private readonly rightElement = viewChild.required('right', { read: ElementRef });
  private readonly brokenElement = viewChild.required('broken', { read: ElementRef });

  protected readonly screen = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  protected readonly outcomes = signal<readonly Outcome[]>([]);
  /** A new number draws new baskets. */
  protected readonly round = signal(0);

  protected setScreen(screen: boolean): void {
    this.screen.set(screen);
    this.guess.set(null);
    this.reset();
  }

  private reset(): void {
    this.result.set(null);
    this.outcomes.set([]);
    this.round.update((round) => round + 1);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.reset();
    this.view.detectChanges();

    const check = this.screen() ? looksAtTheScreen : looksInside;
    const baskets = [
      { name: 'Basket A', component: this.right(), element: this.rightElement().nativeElement },
      { name: 'Basket B', component: this.broken(), element: this.brokenElement().nativeElement },
    ];
    const outcomes = baskets.map(({ name, component, element }) => ({
      name,
      passes: check({ component, element, draw: () => this.view.detectChanges() }),
    }));
    this.outcomes.set(outcomes);
    this.result.set({ guess, count: outcomes.filter((outcome) => !outcome.passes).length });
    this.progress.complete(this.slug());
  }

  protected readonly insideTest = `import { TestBed } from '@angular/core/testing';
import { BrokenBasket } from './basket';

// This one passes, and the button does nothing.
describe('BrokenBasket', () => {
  it('counts what add() adds', () => {
    const basket = TestBed.createComponent(BrokenBasket).componentInstance;

    basket.add();

    expect(basket.count()).toBe(1);
  });
});`;

  protected readonly screenTest = `import { TestBed } from '@angular/core/testing';
import { Basket } from './basket';

describe('Basket', () => {
  it('shows what the button added', async () => {
    const fixture = TestBed.createComponent(Basket);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('In your basket: 1');
  });
});`;

  // Copied from a real run of basket.spec.ts with BrokenBasket in the place of Basket.
  protected readonly failure = ` FAIL  basket.spec.ts > Basket > shows what the button added
AssertionError: expected 'In your basket: 0' to be 'In your basket: 1'
Expected: "In your basket: 1"
Received: "In your basket: 0"

 Test Files  1 failed (1)
      Tests  1 failed (1)`;

  protected readonly findCode = `const add = [...page.querySelectorAll('button')].find(
  (button) => button.textContent?.trim() === 'Add to basket',
);
add!.click();`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly lightCode = `import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-light',
  template: \`
    <button type="button" (click)="on.set(!on())">Switch</button>
    <p>The light is {{ on() ? 'on' : 'off' }}.</p>
  \`,
})
export class Light {
  protected readonly on = signal(false);
}`;

  protected readonly lightTest = `import { TestBed } from '@angular/core/testing';
import { Light } from './light';

describe('Light', () => {
  it('turns on when the button is pressed', async () => {
    const fixture = TestBed.createComponent(Light);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('p')?.textContent).toBe('The light is off.');

    page.querySelector('button')!.click();
    await fixture.whenStable();

    expect(page.querySelector('p')?.textContent).toBe('The light is on.');
  });
});`;
}
