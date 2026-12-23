import { Component } from '@angular/core';
import { SalesChart } from './sales-chart';

@Component({
  selector: 'app-chart-page',
  imports: [SalesChart],
  template: `
    <p class="intro">Scroll down to see the chart.</p>
    @defer (on viewport) {
      <app-sales-chart />
    } @placeholder {
      <p class="wait">Chart coming</p>
    }
  `,
  styles: '.intro { min-height: 120vh; } .wait { min-height: 3em; }',
})
export class ChartPage {}
