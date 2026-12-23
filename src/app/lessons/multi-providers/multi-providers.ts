import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { AppWithThree, AppWithTwo } from './demo';
import { InDepth } from './in-depth';

const PDF_LINE = "{ provide: EXPORT_FORMATS, useValue: 'PDF', multi: true }";

@Component({
  selector: 'app-multi-providers',
  imports: [AppWithThree, AppWithTwo, BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './multi-providers.html',
  styleUrls: ['../../lesson/lesson.css', './multi-providers.css'],
})
export class MultiProviders {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly demo = viewChild<AppWithTwo | AppWithThree>('demo');

  protected readonly inApp = signal(false);
  protected readonly guess = signal<number | null>(null);
  /** The run on the stage, with the prediction made for it. */
  protected readonly asked = signal<{ guess: number } | null>(null);

  protected readonly count = computed(() => this.demo()?.count());

  protected readonly pdfLine = PDF_LINE;

  protected readonly appCode = computed(
    () => `export const EXPORT_FORMATS =
  new InjectionToken<readonly string[]>('EXPORT_FORMATS');

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: EXPORT_FORMATS, useValue: 'CSV', multi: true },
    { provide: EXPORT_FORMATS, useValue: 'JSON', multi: true },${
      this.inApp() ? `\n    ${PDF_LINE},` : ''
    }
  ],
};`,
  );

  protected readonly screenCode = computed(
    () => `@Component({
  selector: 'app-report-screen',${
    this.inApp()
      ? ''
      : `
  providers: [
    ${PDF_LINE},
  ],`
  }
  templateUrl: './report-screen.html',
})
export class ReportScreen {
  readonly formats = inject(EXPORT_FORMATS);
}`,
  );

  // The "Now build it" solution: the source of the three files. build-it.spec.ts runs them and
  // checks that this is the same code.
  protected readonly linksCode = `export const MENU_LINKS = new InjectionToken<readonly string[]>('MENU_LINKS');

// Add these to the providers in app.config.ts.
export const MAIN_LINKS: Provider[] = [
  { provide: MENU_LINKS, useValue: 'Home', multi: true },
  { provide: MENU_LINKS, useValue: 'Help', multi: true },
];`;

  protected readonly menuCode = `@Component({
  selector: 'app-menu',
  template: \`
    <ul>
      @for (link of links; track link) {
        <li>{{ link }}</li>
      }
    </ul>
  \`,
})
export class Menu {
  protected readonly links = inject(MENU_LINKS);
}`;

  protected readonly adminCode = `@Component({
  selector: 'app-admin-menu',
  imports: [Menu],
  providers: [
    {
      provide: MENU_LINKS,
      useFactory: () => [...inject(MENU_LINKS, { skipSelf: true }), 'Users'],
    },
  ],
  template: '<app-menu />',
})
export class AdminMenu {}`;

  protected readonly solutionLine =
    "useFactory: () => [...inject(MENU_LINKS, { skipSelf: true }), 'Users'],";

  protected moveLine(inApp: boolean): void {
    this.inApp.set(inApp);
    this.guess.set(null);
    this.asked.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.asked.set({ guess });
    this.progress.complete(this.slug());
  }
}
