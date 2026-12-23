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
import { Tag, TagsWithInnerRule, TagsWithVariable } from './tags';

@Component({
  selector: 'app-style-it-from-the-outside',
  imports: [BuildIt, CodeSample, Experiment, Tag, TagsWithInnerRule, TagsWithVariable],
  templateUrl: './style-it-from-the-outside.html',
  styleUrls: ['../../lesson/lesson.css', './style-it-from-the-outside.css'],
})
export class StyleItFromTheOutside {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly demo = viewChild.required<ElementRef<HTMLElement>>('demo');

  protected readonly variable = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; count: number } | null>(null);
  /** Whether the page with its styles is on screen, instead of three untouched tags. */
  protected readonly drawn = signal(false);

  protected setVariable(variable: boolean): void {
    this.variable.set(variable);
    this.guess.set(null);
    this.result.set(null);
    this.drawn.set(false);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    // The page is drawn at once, so that the browser can be asked how each tag looks.
    this.drawn.set(true);
    this.view.detectChanges();
    const labels = [...this.demo().nativeElement.querySelectorAll('.label')];
    const count = labels.filter((label) => getComputedStyle(label).borderTopWidth === '4px').length;
    this.result.set({ guess, count });
    this.progress.complete(this.slug());
  }

  protected readonly tagCode = `@Component({
  selector: 'app-tag',
  template: \`<span class="label"><ng-content /></span>\`,
  styles: \`
    .label {
      /* The tag's offer: a width anybody may set, or 1px. */
      border-width: var(--tag-edge, 1px);
      /* … */
    }
  \`,
})
export class Tag {}`;

  protected readonly innerCode = `@Component({
  selector: 'app-orders',
  imports: [Tag],
  template: \`<app-tag>Paid</app-tag>\`,
  // Matches nothing: .label is not in this template.
  styles: \`app-tag .label { border-width: 4px; }\`,
})
export class Orders {}`;

  protected readonly variableCode = `@Component({
  selector: 'app-orders',
  imports: [Tag],
  template: \`<app-tag>Paid</app-tag>\`,
  // app-tag is in this template, and the label inherits the value.
  styles: \`app-tag { --tag-edge: 4px; }\`,
})
export class Orders {}`;

  protected readonly variantCode = `@Component({
  selector: 'app-tag',
  host: { '[class.urgent]': 'urgent()' },
  template: \`<span class="label"><ng-content /></span>\`,
  styles: \`:host(.urgent) .label { border-width: 4px; }\`,
})
export class Tag {
  readonly urgent = input(false);
}

// In the page's template:
<app-tag [urgent]="true">Late</app-tag>`;

  protected readonly deepCode = `/* In the page. It reaches every .label inside its app-tags. */
:host ::ng-deep app-tag .label {
  border-width: 4px;
}`;

  // The "Now build it" solution: the source of score.ts and scores.ts. build-it.spec.ts runs
  // those files and checks that this is the same code.
  protected readonly scoreCode = `@Component({
  selector: 'app-score',
  template: \`<span class="score"><ng-content /></span>\`,
  styles: \`
    .score {
      font-size: var(--score-size, 1rem);
    }
  \`,
})
export class Score {}`;

  protected readonly scoresCode = `@Component({
  selector: 'app-scores',
  imports: [Score],
  template: \`
    <app-score class="winner">Ana: 31</app-score>
    <app-score>Ben: 24</app-score>
    <app-score>Caz: 18</app-score>
  \`,
  styles: \`
    app-score {
      display: block;
    }

    .winner {
      --score-size: 2rem;
    }
  \`,
})
export class Scores {}`;
}
