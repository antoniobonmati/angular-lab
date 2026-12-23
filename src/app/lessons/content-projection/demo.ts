// Three closed panels, with their reports written two ways.
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  contentChild,
  inject,
  input,
  Service,
  signal,
  TemplateRef,
} from '@angular/core';

/** How many reports were created. */
@Service({ autoProvided: false })
export class ReportLog {
  created = 0;
}

@Component({
  selector: 'app-report',
  template: '<p>Report number {{ number }}</p>',
})
export class Report {
  protected readonly number = ++inject(ReportLog).created;
}

@Component({
  selector: 'app-panel',
  imports: [NgTemplateOutlet],
  template: `
    <button type="button" class="btn" [attr.aria-expanded]="open()" (click)="toggle()">
      {{ title() }}
    </button>
    @if (open()) {
      <ng-content />
      <ng-container [ngTemplateOutlet]="body()" />
    }
  `,
  styleUrl: './panel.css',
})
export class Panel {
  readonly title = input.required<string>();
  /** An <ng-template> between the tags, if there is one. */
  protected readonly body = contentChild(TemplateRef);
  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}

@Component({
  selector: 'app-written-between',
  imports: [Panel, Report],
  template: `
    <app-panel title="Sales"><app-report /></app-panel>
    <app-panel title="Stock"><app-report /></app-panel>
    <app-panel title="Staff"><app-report /></app-panel>
  `,
})
export class WrittenBetween {}

@Component({
  selector: 'app-in-templates',
  imports: [Panel, Report],
  template: `
    <app-panel title="Sales"
      ><ng-template><app-report /></ng-template
    ></app-panel>
    <app-panel title="Stock"
      ><ng-template><app-report /></ng-template
    ></app-panel>
    <app-panel title="Staff"
      ><ng-template><app-report /></ng-template
    ></app-panel>
  `,
})
export class InTemplates {}
