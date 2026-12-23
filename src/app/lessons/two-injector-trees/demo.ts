// A card with providers, and a badge it creates in code with an injector of its own.
import {
  Component,
  ComponentRef,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Provider,
  Type,
  viewChild,
  ViewContainerRef,
} from '@angular/core';

export const SIZE = new InjectionToken<string>('SIZE');
export const TONE = new InjectionToken<string>('TONE');
export const MOTION = new InjectionToken<string>('MOTION');

/** What the injector passed to createComponent() provides: all three. */
export const INJECTOR_PROVIDERS: Provider[] = [
  { provide: SIZE, useValue: 'large' },
  { provide: TONE, useValue: 'loud' },
  { provide: MOTION, useValue: 'bouncy' },
];

/** What a badge received, and who answered. */
export interface Setting {
  readonly name: string;
  readonly value: string;
  readonly from: 'card' | 'injector';
}

function setting(name: string, value: string): Setting {
  const fromInjector = INJECTOR_PROVIDERS.some(
    (provider) => 'useValue' in provider && provider.useValue === value,
  );
  return { name, value, from: fromInjector ? 'injector' : 'card' };
}

const TEMPLATE = `
  <b>Badge</b>
  <ul>
    @for (setting of settings; track setting.name) {
      <li [attr.data-setting]="setting.name">
        {{ setting.name }}: <b>{{ setting.value }}</b
        >, from the {{ setting.from }}
      </li>
    }
  </ul>
`;

const STYLES = `
  :host {
    display: block;
    margin-top: 10px;
    padding: 10px 12px;
    border: 2px solid var(--one);
    border-radius: 12px;
  }
`;

/** Asks with inject(), which starts at the badge’s own element. */
@Component({ selector: 'app-demo-badge', template: TEMPLATE, styles: STYLES })
export class Badge {
  readonly settings = [
    setting('size', inject(SIZE)),
    setting('tone', inject(TONE)),
    setting('motion', inject(MOTION)),
  ];
}

/** Asks its EnvironmentInjector: the other tree. */
@Component({ selector: 'app-demo-badge-environment', template: TEMPLATE, styles: STYLES })
export class EnvironmentBadge {
  private readonly environment = inject(EnvironmentInjector);
  readonly settings = [
    setting('size', this.environment.get(SIZE)),
    setting('tone', this.environment.get(TONE)),
    setting('motion', this.environment.get(MOTION)),
  ];
}

@Component({
  selector: 'app-demo-card',
  providers: [
    { provide: SIZE, useValue: 'small' },
    { provide: TONE, useValue: 'quiet' },
  ],
  template: `
    <b>Card</b>
    <p>provides size: small, tone: quiet</p>
    <ng-container #slot />
  `,
  styles: `
    :host {
      display: block;
      padding: 12px 14px;
      border: 2px solid var(--line);
      border-radius: 14px;
    }
  `,
})
export class Card {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });

  /** Replaces whatever the card showed with a new badge. */
  open<T>(badge: Type<T>, environmentInjector: EnvironmentInjector): ComponentRef<T> {
    this.close();
    return this.slot().createComponent(badge, { environmentInjector });
  }

  close(): void {
    this.slot().clear();
  }
}
