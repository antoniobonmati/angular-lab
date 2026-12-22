// A report screen inside an "app", with the PDF format registered in one or the other.
import { Component, computed, inject, InjectionToken, viewChild } from '@angular/core';

export const EXPORT_FORMATS = new InjectionToken<readonly string[]>('EXPORT_FORMATS');

const CSV = { provide: EXPORT_FORMATS, useValue: 'CSV', multi: true };
const JSON_FORMAT = { provide: EXPORT_FORMATS, useValue: 'JSON', multi: true };
const PDF = { provide: EXPORT_FORMATS, useValue: 'PDF', multi: true };

@Component({
  selector: 'app-report-screen',
  templateUrl: './report-screen.html',
  styleUrl: './report-screen.css',
})
export class ReportScreen {
  readonly formats = inject(EXPORT_FORMATS);
}

/** The same screen, registering PDF itself. */
@Component({
  selector: 'app-report-screen-pdf',
  providers: [PDF],
  templateUrl: './report-screen.html',
  styleUrl: './report-screen.css',
})
export class ReportScreenWithPdf extends ReportScreen {}

// The outer component plays the app, so the lesson page's own providers stay out of the demo.

@Component({
  selector: 'app-demo-app',
  imports: [ReportScreenWithPdf],
  providers: [CSV, JSON_FORMAT],
  template: '<app-report-screen-pdf />',
})
export class AppWithTwo {
  private readonly screen = viewChild(ReportScreenWithPdf);
  readonly count = computed(() => this.screen()?.formats.length);
}

@Component({
  selector: 'app-demo-app-all',
  imports: [ReportScreen],
  providers: [CSV, JSON_FORMAT, PDF],
  template: '<app-report-screen />',
})
export class AppWithThree {
  private readonly screen = viewChild(ReportScreen);
  readonly count = computed(() => this.screen()?.formats.length);
}
