import { ChangeDetectorRef, Component, computed, inject, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { InTemplates, ReportLog, WrittenBetween } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-content-projection',
  imports: [BuildIt, CodeSample, Experiment, InDepth, InTemplates, WrittenBetween],
  providers: [ReportLog],
  templateUrl: './content-projection.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class ContentProjection {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly log = inject(ReportLog);

  protected readonly templates = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{
    guess: number;
    created: number;
    templates: boolean;
  } | null>(null);
  /** A new number draws a new page of panels; 0 draws none. */
  protected readonly round = signal(0);
  /** Only grows, so that a run never reuses what an earlier one drew. */
  private runs = 0;

  protected setTemplates(templates: boolean): void {
    this.templates.set(templates);
    this.guess.set(null);
    this.result.set(null);
    this.round.set(0);
  }

  /** Draws the three closed panels and reads how many reports that created. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.log.created = 0;
    this.round.set(++this.runs);
    this.view.detectChanges();
    this.result.set({ guess, created: this.log.created, templates: this.templates() });
    this.progress.complete(this.slug());
  }

  protected readonly panelCode = `@Component({
  selector: 'app-panel',
  imports: [NgTemplateOutlet],
  template: \`
    <button (click)="toggle()">{{ title() }}</button>
    @if (open()) {
      <ng-content />
      <ng-container [ngTemplateOutlet]="body()" />
    }
  \`,
})
export class Panel {
  readonly title = input.required<string>();
  readonly body = contentChild(TemplateRef);
  readonly open = signal(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}`;

  protected readonly pageCode = computed(() =>
    this.templates()
      ? `<app-panel title="Sales">
  <ng-template>
    <app-report />
  </ng-template>
</app-panel>`
      : `<app-panel title="Sales">
  <app-report />
</app-panel>`,
  );

  // The "Now build it" solution: the source of lazy-panel.ts, report-page.ts and chart.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly lazyPanelCode = `@Component({
  selector: 'app-lazy-panel',
  imports: [NgTemplateOutlet],
  template: \`
    <button type="button" [attr.aria-expanded]="open()" (click)="toggle()">{{ title() }}</button>
    @if (open()) {
      <ng-container [ngTemplateOutlet]="body()" />
    }
  \`,
})
export class LazyPanel {
  readonly title = input.required<string>();
  protected readonly body = contentChild.required(TemplateRef);
  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}`;

  protected readonly reportPageCode = `@Component({
  selector: 'app-report-page',
  imports: [Chart, LazyPanel],
  template: \`
    <app-lazy-panel title="Sales">
      <ng-template>
        <app-chart />
      </ng-template>
    </app-lazy-panel>
  \`,
})
export class ReportPage {}`;

  protected readonly chartCode = `@Component({
  selector: 'app-chart',
  template: '<p>Sales chart</p>',
})
export class Chart {
  constructor() {
    console.log('Chart created');
  }
}`;
}
