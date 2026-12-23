// Three reports, one under another, in a box that shows one report at a time.
import { Component, input } from '@angular/core';
import { SalesReport } from './sales-report';
import { StockReport } from './stock-report';
import { TeamReport } from './team-report';

@Component({
  selector: 'app-reports',
  // Used only inside @defer below, so each one's code leaves the first download.
  imports: [SalesReport, StockReport, TeamReport],
  template: `
    <div class="box" tabindex="0" role="region" aria-label="Demo: three reports">
      @defer (on viewport) {
        <app-sales-report />
      } @placeholder {
        <p class="wait" [class.tall]="tall()">Sales report, not loaded</p>
      }
      @defer (on viewport) {
        <app-stock-report />
      } @placeholder {
        <p class="wait" [class.tall]="tall()">Stock report, not loaded</p>
      }
      @defer (on viewport) {
        <app-team-report />
      } @placeholder {
        <p class="wait" [class.tall]="tall()">Team report, not loaded</p>
      }
    </div>
  `,
  styles: `
    .box {
      display: grid;
      align-content: start;
      gap: 16px;
      height: 216px;
      padding: 8px;
      overflow: auto;
      border: 2px solid var(--line);
      border-radius: 14px;
    }

    .wait {
      padding: 6px 12px;
      border: 2px dashed var(--line);
      border-radius: 12px;
    }

    .wait.tall {
      height: 200px;
    }
  `,
})
export class Reports {
  /** Whether each placeholder is as tall as the report that replaces it. */
  readonly tall = input(false);
}
