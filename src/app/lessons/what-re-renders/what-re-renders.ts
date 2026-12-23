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
import { RenderLog, Shop, Stock, TEMPLATES } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly ran: readonly string[];
  readonly fromCode: boolean;
}

@Component({
  selector: 'app-what-re-renders',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Shop],
  providers: [RenderLog, Stock],
  templateUrl: './what-re-renders.html',
  styleUrls: ['../../lesson/lesson.css', './what-re-renders.css'],
})
export class WhatReRenders {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly log = inject(RenderLog);
  private readonly stock = inject(Stock);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly templates = TEMPLATES;
  protected readonly fromCode = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);

  protected setFromCode(fromCode: boolean): void {
    this.fromCode.set(fromCode);
    this.guess.set(null);
    this.result.set(null);
  }

  /** Does one thing to the shop, renders, and reads which templates ran. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const fromCode = this.fromCode();
    // Whatever was waiting to render is done with before the measurement starts.
    this.view.detectChanges();
    this.log.ran.clear();
    if (fromCode) this.stock.jars.update((jars) => jars + 1);
    else this.demo().nativeElement.querySelector('button')!.click();
    this.view.detectChanges();
    this.result.set({ guess, ran: [...this.log.ran], fromCode });
    this.progress.complete(this.slug());
  }

  protected readonly shelfCode = `@Component({
  selector: 'app-shelf',
  template: \`
    <p>{{ stock.jars() }} jars of jam</p>
    <button type="button" (click)="nothing()">Do nothing</button>
  \`,
})
export class Shelf {
  protected readonly stock = inject(Stock);

  protected nothing(): void {}
}`;

  protected readonly treeCode = `// Shop → Aisle → Shelf
//      → Till
@Component({
  selector: 'app-shop',
  imports: [Aisle, Till],
  template: '<app-aisle /> <app-till />',
})
export class Shop {}`;

  // The "Now build it" solution: the source of scoreboard.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly scoreboardCode = `@Component({
  selector: 'app-score-card',
  template: '<p>Points: {{ score().points }}</p>',
})
export class ScoreCard {
  readonly score = input.required<{ points: number }>();
}

@Component({
  selector: 'app-scoreboard',
  imports: [ScoreCard],
  template: \`
    <app-score-card [score]="score()" />
    <button type="button" (click)="addPoint()">Add a point</button>
  \`,
})
export class Scoreboard {
  readonly score = signal({ points: 0 });

  addPoint(): void {
    // A new object: the card gets an input that is not the one it has.
    this.score.update((score) => ({ ...score, points: score.points + 1 }));
  }
}`;
}
