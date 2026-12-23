import { Component } from '@angular/core';
import { Chart } from './chart';
import { LazyPanel } from './lazy-panel';

@Component({
  selector: 'app-report-page',
  imports: [Chart, LazyPanel],
  template: `
    <app-lazy-panel title="Sales">
      <ng-template>
        <app-chart />
      </ng-template>
    </app-lazy-panel>
  `,
})
export class ReportPage {}
