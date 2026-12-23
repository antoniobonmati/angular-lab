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
import { PickerFirst, PickerKept } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-choice-that-resets',
  imports: [BuildIt, CodeSample, Experiment, InDepth, PickerFirst, PickerKept],
  templateUrl: './choice-that-resets.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ChoiceThatResets {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly keep = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; position: number; keep: boolean } | null>(
    null,
  );
  /** A new number draws a new picker. */
  protected readonly round = signal(0);

  protected setKeep(keep: boolean): void {
    this.keep.set(keep);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Picks Express and loads the list again, on the page, then reads which radio is checked. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    const radios = () => [...demo.querySelectorAll<HTMLInputElement>('input')];
    radios()[2].click();
    this.view.detectChanges();
    demo.querySelector<HTMLButtonElement>('.reload')!.click();
    this.view.detectChanges();
    const position = radios().findIndex((radio) => radio.checked) + 1;
    this.result.set({ guess, position, keep: this.keep() });
    this.progress.complete(this.slug());
  }

  protected readonly firstCode = `readonly options = signal(load());

readonly chosen = linkedSignal(() => this.options()[0]);`;

  protected readonly keptCode = `readonly options = signal(load());

readonly chosen = linkedSignal<Option[], Option>({
  source: this.options,
  computation: (options, previous) =>
    options.find((option) => option.id === previous?.value.id)
      ?? options[0],
});`;

  // The "Now build it" solution: the source of shirt.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly shirtCode = `const SHIRTS = [
  ['S', 'M', 'L'],
  ['M', 'L', 'XL'],
];

@Component({
  selector: 'app-shirt',
  template: \`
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
  \`,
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
}`;
}
