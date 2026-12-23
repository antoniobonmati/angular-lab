import {
  ChangeDetectorRef,
  Component,
  computed,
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
import { AskingShop, PassingShop } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-transform-values-for-display',
  imports: [AskingShop, BuildIt, CodeSample, Experiment, InDepth, PassingShop],
  templateUrl: './transform-values-for-display.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class TransformValuesForDisplay {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild<ElementRef<HTMLElement>>('demo');

  protected readonly passes = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    changed: number;
    passes: boolean;
  } | null>(null);
  /** A new number draws a new shop, in euros; 0 draws none. */
  protected readonly round = signal(0);
  /** Only grows, so that a run never reuses what an earlier one drew. */
  private runs = 0;

  protected setPasses(passes: boolean): void {
    this.passes.set(passes);
    this.guess.set(null);
    this.result.set(null);
    this.round.set(0);
  }

  /** Changes the currency of a new shop and compares the prices before and after. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.set(++this.runs);
    this.view.detectChanges();
    const demo = this.demo()!.nativeElement;
    const prices = () => [...demo.querySelectorAll('output')].map((price) => price.textContent);

    const before = prices();
    demo.querySelector('button')!.click();
    this.view.detectChanges();
    const changed = prices().filter((price, index) => price !== before[index]).length;

    this.result.set({ guess, changed, passes: this.passes() });
    this.progress.complete(this.slug());
  }

  protected readonly pipeCode = `@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  private readonly currency = inject(Currency);

  transform(amount: number, sign = this.currency.sign()): string {
    return sign + amount;
  }
}`;

  protected readonly templateCode = computed(() =>
    this.passes()
      ? `<p>Selling in {{ currency.sign() }}</p>
<li>Tea {{ 4 | price: currency.sign() }}</li>
<li>Coffee {{ 6 | price: currency.sign() }}</li>
<li>Cake {{ 9 | price: currency.sign() }}</li>`
      : `<p>Selling in {{ currency.sign() }}</p>
<li>Tea {{ 4 | price }}</li>
<li>Coffee {{ 6 | price }}</li>
<li>Cake {{ 9 | price }}</li>`,
  );

  protected readonly templateMark = computed(() =>
    this.passes() ? '4 | price: currency.sign()' : '4 | price',
  );

  // The "Now build it" solution: the source of temperature-pipe.ts and weather.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly temperatureCode = `@Pipe({ name: 'temperature' })
export class TemperaturePipe implements PipeTransform {
  // All it needs arrives as an argument, so Angular sees every change.
  transform(celsius: number, unit: 'C' | 'F'): string {
    const degrees = unit === 'F' ? celsius * 1.8 + 32 : celsius;
    return \`\${Math.round(degrees)} °\${unit}\`;
  }
}`;

  protected readonly weatherCode = `@Component({
  selector: 'app-weather',
  imports: [TemperaturePipe],
  template: \`
    <ul>
      @for (reading of readings; track reading) {
        <li>{{ reading | temperature: unit() }}</li>
      }
    </ul>
    <button type="button" (click)="toggle()">Change unit</button>
  \`,
})
export class Weather {
  protected readonly readings = [0, 21, 30];
  protected readonly unit = signal<'C' | 'F'>('C');

  protected toggle(): void {
    this.unit.update((unit) => (unit === 'C' ? 'F' : 'C'));
  }
}`;
}
