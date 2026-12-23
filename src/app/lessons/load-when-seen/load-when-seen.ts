import {
  ApplicationRef,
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
import { Built } from './built';
import { Reports } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly tall: boolean;
  /** How many reports had been created before anybody scrolled. */
  readonly count: number;
  /** JavaScript files this run downloaded. None on a later run: the browser has them. */
  readonly files: number;
  readonly kilobytes: string;
}

/** Resolves once the browser has drawn a frame. */
const frame = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

@Component({
  selector: 'app-load-when-seen',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Reports],
  providers: [Built],
  templateUrl: './load-when-seen.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class LoadWhenSeen {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private round = 0;

  protected readonly built = inject(Built);
  protected readonly tall = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly shown = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected setTall(tall: boolean): void {
    this.tall.set(tall);
    this.clear();
    this.guess.set(null);
  }

  /** Adds the box to the page, lets the browser look at it, and counts what was created. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    this.clear();
    const round = this.round;
    this.progress.complete(this.slug());
    // The reports of the last run are removed before new ones are made.
    this.view.detectChanges();
    // "on viewport" means the browser's viewport: the whole box has to be on screen.
    this.stage().nativeElement.scrollIntoView({ block: 'center' });

    const start = performance.now();
    this.shown.set(true);
    await this.app.whenStable();
    // The browser reports what is in view after it has drawn.
    await frame();
    await frame();
    // Stable again once everything that started loading has arrived.
    await this.app.whenStable();
    if (round !== this.round) return;

    const files = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter(
      (entry) => entry.startTime >= start && entry.name.endsWith('.js'),
    );
    const bytes = files.reduce((sum, file) => sum + file.encodedBodySize, 0);
    this.result.set({
      guess,
      tall: this.tall(),
      count: this.built.names().length,
      files: files.length,
      kilobytes: (bytes / 1000).toFixed(1),
    });
  }

  private clear(): void {
    this.round++;
    this.shown.set(false);
    this.built.reset();
    this.result.set(null);
  }

  protected readonly deferCode = `@Component({
  selector: 'app-reports',
  imports: [SalesReport, StockReport, TeamReport],
  template: \`
    @defer (on viewport) {
      <app-sales-report />
    } @placeholder {
      <p class="wait">Sales report, not loaded</p>
    }
    <!-- the same for stock and team -->
  \`,
})
export class Reports {}`;

  protected readonly tallCode = `.wait {
  /* The size of the report that takes its place. */
  height: 200px;
}`;

  // The "Now build it" solution: the sources of sales-chart.ts and chart-page.ts.
  // build-it.spec.ts runs them and checks that this is the same code.
  protected readonly chartCode = `@Component({
  selector: 'app-sales-chart',
  template: '<p>Sales this week: 42</p>',
})
export class SalesChart {}`;

  protected readonly chartPageCode = `@Component({
  selector: 'app-chart-page',
  imports: [SalesChart],
  template: \`
    <p class="intro">Scroll down to see the chart.</p>
    @defer (on viewport) {
      <app-sales-chart />
    } @placeholder {
      <p class="wait">Chart coming</p>
    }
  \`,
  styles: '.intro { min-height: 120vh; } .wait { min-height: 3em; }',
})
export class ChartPage {}`;
}
