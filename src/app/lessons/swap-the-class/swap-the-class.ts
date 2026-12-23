import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Shop } from './demo';
import { InDepth } from './in-depth';

const USE_CLASS = '{ provide: Logger, useClass: AuditLogger }';
const USE_EXISTING = '{ provide: Logger, useExisting: AuditLogger }';

@Component({
  selector: 'app-swap-the-class',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Shop],
  templateUrl: './swap-the-class.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class SwapTheClass {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly shop = viewChild(Shop);

  protected readonly existing = signal(false);
  protected readonly guess = signal<number | null>(null);
  /** The run on the stage: its prediction, and a number that makes each run a new shop. */
  protected readonly asked = signal<{ guess: number; run: number } | null>(null);
  private runs = 0;

  protected readonly count = computed(() => this.shop()?.loggers());

  protected readonly providerLine = computed(() => (this.existing() ? USE_EXISTING : USE_CLASS));

  protected readonly loggerCode = `@Service()
export class Logger {
  readonly lines = signal<readonly string[]>([]);

  log(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }
}

@Service()
export class AuditLogger extends Logger {}`;

  protected readonly checkoutCode = computed(
    () => `@Component({
  selector: 'app-checkout',
  providers: [
    ${this.providerLine()},
  ],
  templateUrl: './checkout.html',
})
export class Checkout {
  readonly logger = inject(Logger);
}`,
  );

  protected readonly auditCode = `@Component({
  selector: 'app-audit-screen',
  templateUrl: './audit-screen.html',
})
export class AuditScreen {
  readonly logger = inject(AuditLogger);
}`;

  // The "Now build it" solution: the source of the three files. build-it.spec.ts runs them and
  // checks that this is the same code.
  protected readonly loggersCode = `@Service()
export class Logger {
  readonly lines = signal<readonly string[]>([]);

  log(line: string): void {
    this.lines.update((lines) => [...lines, line]);
  }
}

@Service()
export class FileLogger extends Logger {}`;

  protected readonly buttonCode = `@Component({
  selector: 'app-save-button',
  template: '<button type="button" (click)="save()">Save</button>',
})
export class SaveButton {
  private readonly logger = inject(Logger);

  protected save(): void {
    this.logger.log('Report saved');
  }
}`;

  protected readonly reportCode = `@Component({
  selector: 'app-report',
  imports: [SaveButton],
  providers: [{ provide: Logger, useExisting: FileLogger }],
  template: \`
    <app-save-button />
    <ul>
      @for (line of file.lines(); track $index) {
        <li>{{ line }}</li>
      }
    </ul>
  \`,
})
export class Report {
  protected readonly file = inject(FileLogger);
}`;

  protected readonly solutionLine = '{ provide: Logger, useExisting: FileLogger }';

  protected setExisting(existing: boolean): void {
    this.existing.set(existing);
    this.guess.set(null);
    this.asked.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.asked.set({ guess, run: ++this.runs });
    this.progress.complete(this.slug());
  }
}
