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
import { OpenGroupForm, SafeGroupForm } from './group-forms';

@Component({
  selector: 'app-a-store-nobody-can-break',
  imports: [BuildIt, CodeSample, Experiment, OpenGroupForm, SafeGroupForm],
  templateUrl: './a-store-nobody-can-break.html',
  styleUrls: ['../../lesson/lesson.css', './a-store-nobody-can-break.css'],
})
export class AStoreNobodyCanBreak {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly locked = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** A new number draws a new demo. */
  protected readonly round = signal(0);

  protected setLocked(locked: boolean): void {
    this.locked.set(locked);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // A new room, drawn at once, so that the page can press the button and read the number.
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    const demo = this.demo().nativeElement;
    demo.querySelector('button')!.click();
    this.view.detectChanges();
    this.result.set({ guess, count: Number(demo.querySelector('output')!.textContent) });
    this.progress.complete(this.slug());
  }

  protected readonly openCode = `@Service()
export class Seats {
  readonly total = 5;
  readonly taken = signal(4);

  book(seats: number): void {
    if (this.taken() + seats <= this.total) {
      this.taken.update((taken) => taken + seats);
    }
  }
}

// GroupForm, written later by somebody else:
this.seats.taken.update((taken) => taken + 3);`;

  protected readonly safeCode = `@Service()
export class Seats {
  readonly total = 5;
  private readonly booked = signal(4);
  readonly taken = this.booked.asReadonly();

  book(seats: number): void {
    if (this.booked() + seats <= this.total) {
      this.booked.update((taken) => taken + seats);
    }
  }
}

// GroupForm can only ask. taken.update() no longer compiles.
this.seats.book(3);`;

  protected readonly listCode = `private readonly list = signal<readonly string[]>([]);
readonly names = this.list.asReadonly();

// names().push('Ben') is now a type error.`;

  // The "Now build it" solution: the source of volume-store.ts and volume.ts. build-it.spec.ts
  // runs those files and checks that this is the same code.
  protected readonly volumeStoreCode = `@Service()
export class VolumeStore {
  private readonly value = signal(5);
  readonly level = this.value.asReadonly();

  louder(): void {
    this.value.update((level) => Math.min(level + 1, 10));
  }

  quieter(): void {
    this.value.update((level) => Math.max(level - 1, 0));
  }
}`;

  protected readonly volumeCode = `@Component({
  selector: 'app-volume',
  template: \`
    <p>
      Volume: <output>{{ store.level() }}</output>
    </p>
    <button type="button" (click)="store.quieter()">Quieter</button>
    <button type="button" (click)="store.louder()">Louder</button>
  \`,
})
export class Volume {
  readonly store = inject(VolumeStore);
}`;
}
