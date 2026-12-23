// In a file of its own, so it can be left out of the first download.
import { Component, inject } from '@angular/core';
import { Built } from './built';

@Component({
  selector: 'app-sales-report',
  host: { class: 'report' },
  template: '<p><b>Sales report</b></p><p>Its code arrived, and it was created.</p>',
  styleUrl: './report.css',
})
export class SalesReport {
  constructor() {
    inject(Built).add('Sales');
  }
}
