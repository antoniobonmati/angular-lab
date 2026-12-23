import {
  Component,
  computed,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { Badge, Card, EnvironmentBadge, INJECTOR_PROVIDERS } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly count: number;
  readonly askedEnvironment: boolean;
}

@Component({
  selector: 'app-two-injector-trees',
  imports: [BuildIt, Card, CodeSample, Experiment, InDepth],
  templateUrl: './two-injector-trees.html',
  styleUrls: ['../../lesson/lesson.css', './two-injector-trees.css'],
})
export class TwoInjectorTrees {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly appInjector = inject(EnvironmentInjector);
  private readonly card = viewChild.required(Card);
  private injector?: EnvironmentInjector;

  protected readonly askEnvironment = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<Result | null>(null);

  protected readonly openCode = `@Component({
  selector: 'app-card',
  providers: [
    { provide: SIZE, useValue: 'small' },
    { provide: TONE, useValue: 'quiet' },
  ],
  template: '<ng-container #slot />',
})
export class Card {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  private readonly appInjector = inject(EnvironmentInjector);

  open(): void {
    const injector = createEnvironmentInjector(
      [
        { provide: SIZE, useValue: 'large' },
        { provide: TONE, useValue: 'loud' },
        { provide: MOTION, useValue: 'bouncy' },
      ],
      this.appInjector,
    );
    this.slot().createComponent(Badge, { environmentInjector: injector });
  }
}`;

  private readonly askLine = computed(() =>
    this.askEnvironment() ? 'inject(EnvironmentInjector)' : 'inject(SIZE)',
  );

  protected readonly badgeMark = this.askLine;

  protected readonly badgeCode = computed(() =>
    this.askEnvironment()
      ? `export class Badge {
  private readonly environment = inject(EnvironmentInjector);

  readonly size = this.environment.get(SIZE);
  readonly tone = this.environment.get(TONE);
  readonly motion = this.environment.get(MOTION);
}`
      : `export class Badge {
  readonly size = inject(SIZE);
  readonly tone = inject(TONE);
  readonly motion = inject(MOTION);
}`,
  );

  // The "Now build it" solution: the source of toast.ts and alert-panel.ts. build-it.spec.ts
  // runs those files and checks that this is the same code.
  protected readonly toastCode = `export const THEME = new InjectionToken<string>('THEME');

@Component({
  selector: 'app-toast',
  template: '<p>Theme: {{ theme }}</p>',
})
export class Toast {
  protected readonly theme = inject(THEME);
}`;

  protected readonly panelCode = `@Component({
  selector: 'app-alert-panel',
  providers: [{ provide: THEME, useValue: 'calm' }],
  template: \`
    <button type="button" (click)="open()">Show alert</button>
    <ng-container #slot />
  \`,
})
export class AlertPanel {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  private readonly injector = inject(Injector);

  protected open(): void {
    this.slot().createComponent(Toast, {
      injector: Injector.create({
        providers: [{ provide: THEME, useValue: 'alert' }],
        parent: this.injector,
      }),
    });
  }
}`;

  protected readonly solutionLine = 'injector: Injector.create({';

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroyInjector());
  }

  protected setAskEnvironment(askEnvironment: boolean): void {
    this.askEnvironment.set(askEnvironment);
    this.guess.set(null);
    this.result.set(null);
    this.clear();
  }

  /** Creates a real badge inside the real card, and reads what it received. */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const askedEnvironment = this.askEnvironment();

    this.clear();
    this.injector = createEnvironmentInjector(
      INJECTOR_PROVIDERS,
      this.appInjector,
      'Demo injector',
    );
    const badge = this.card().open(askedEnvironment ? EnvironmentBadge : Badge, this.injector);

    const count = badge.instance.settings.filter((setting) => setting.from === 'injector').length;
    this.result.set({ guess, count, askedEnvironment });
    this.progress.complete(this.slug());
  }

  private clear(): void {
    this.card().close();
    this.destroyInjector();
  }

  private destroyInjector(): void {
    this.injector?.destroy();
    this.injector = undefined;
  }
}
