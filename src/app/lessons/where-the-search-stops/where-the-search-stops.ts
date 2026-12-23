import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { FormCard, PrivateFormCard } from './demo';
import { InDepth } from './in-depth';

@Component({
  selector: 'app-where-the-search-stops',
  imports: [BuildIt, CodeSample, Experiment, FormCard, InDepth, PrivateFormCard],
  templateUrl: './where-the-search-stops.html',
  styleUrls: ['../../lesson/lesson.css'],
})
export class WhereTheSearchStops {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly demo = viewChild<FormCard | PrivateFormCard>('demo');

  protected readonly viewProviders = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly asked = signal<number | null>(null);

  /** How many of the four calls really got the value. */
  protected readonly count = computed(
    () =>
      this.demo()
        ?.probe()
        .answers.filter((answer) => answer.value !== null).length,
  );

  protected readonly providersLine = computed(
    () =>
      `${this.viewProviders() ? 'viewProviders' : 'providers'}: [{ provide: DENSITY, useValue: 'compact' }],`,
  );

  protected readonly cardCode = computed(
    () => `@Component({
  selector: 'app-form-card',
  imports: [FieldProbe],
  ${this.providersLine()}
  template: '<input appFieldProbe />',
})
export class FormCard {}`,
  );

  protected readonly probeCode = `@Directive({ selector: '[appFieldProbe]' })
export class FieldProbe {
  plain = inject(DENSITY, { optional: true });
  self = inject(DENSITY, { self: true, optional: true });
  skipSelf = inject(DENSITY, { skipSelf: true, optional: true });
  host = inject(DENSITY, { host: true, optional: true });
}`;

  // The "Now build it" solution: the source of hint.ts, toolbar.ts and editor-page.ts.
  // build-it.spec.ts runs those files and checks that this is the same code.
  protected readonly hintCode = `export const HINT_SIZE = new InjectionToken<string>('HINT_SIZE');

@Directive({
  selector: '[appHint]',
  host: { '[title]': 'size + " hint"' },
})
export class Hint {
  protected readonly size = inject(HINT_SIZE, { host: true, optional: true }) ?? 'normal';
}`;

  protected readonly toolbarCode = `@Component({
  selector: 'app-toolbar',
  imports: [Hint],
  viewProviders: [{ provide: HINT_SIZE, useValue: 'small' }],
  template: '<button type="button" appHint>Save</button>',
})
export class Toolbar {}`;

  protected readonly pageCode = `@Component({
  selector: 'app-editor-page',
  imports: [Hint, Toolbar],
  template: \`
    <app-toolbar />
    <button type="button" appHint>Help</button>
  \`,
})
export class EditorPage {}`;

  protected readonly solutionLine = 'inject(HINT_SIZE, { host: true, optional: true })';

  protected setViewProviders(viewProviders: boolean): void {
    this.viewProviders.set(viewProviders);
    this.guess.set(null);
    this.asked.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.asked.set(guess);
    this.progress.complete(this.slug());
  }
}
