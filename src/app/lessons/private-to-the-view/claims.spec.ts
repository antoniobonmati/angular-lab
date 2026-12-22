// What "In depth" says about Angular, checked against the installed version.
import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  inject,
  InjectionToken,
  input,
  Service,
  TemplateRef,
  Type,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

const THEME = new InjectionToken<string>('THEME', { factory: () => 'from root' });

@Component({ selector: 'app-probe', template: '{{ theme }};' })
class Probe {
  readonly theme = inject(THEME);
}

async function textOf(page: Type<unknown>) {
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).textContent?.replace(/\s+/g, '');
}

describe('Private to the view: in depth', () => {
  it('a directive on the card’s tag does not see its viewProviders; the card does', async () => {
    const seen: string[] = [];

    @Directive({ selector: '[appSpy]' })
    class Spy {
      constructor() {
        seen.push(`directive: ${inject(THEME)}`);
      }
    }

    @Component({
      selector: 'app-card',
      viewProviders: [{ provide: THEME, useValue: 'private' }],
      template: '',
    })
    class Card {
      constructor() {
        seen.push(`card: ${inject(THEME)}`);
      }
    }

    @Component({ imports: [Card, Spy], template: '<app-card appSpy />' })
    class Page {}

    await textOf(Page);

    expect(seen.sort()).toEqual(['card: private', 'directive: from root']);
  });

  it('with the same token in both lists, the view and the content get different ones', async () => {
    @Component({
      selector: 'app-card',
      imports: [Probe],
      providers: [{ provide: THEME, useValue: 'forContent' }],
      viewProviders: [{ provide: THEME, useValue: 'forView' }],
      template: '{{ own }};<app-probe /><ng-content />',
    })
    class Card {
      readonly own = inject(THEME);
    }

    @Component({ imports: [Card, Probe], template: '<app-card><app-probe /></app-card>' })
    class Page {}

    expect(await textOf(Page)).toBe('forView;forView;forContent;');
  });

  it('content inside @if, @for or ng-template does see viewProviders', async () => {
    @Component({
      selector: 'app-card',
      viewProviders: [{ provide: THEME, useValue: 'private' }],
      template: '<ng-content />',
    })
    class Card {}

    @Component({
      imports: [Card, Probe],
      template: `
        <app-card
          ><div><app-probe /></div
        ></app-card>
        <app-card>
          @if (true) {
            <app-probe />
          }
        </app-card>
        <app-card>
          @for (item of [1]; track item) {
            <app-probe />
          }
        </app-card>
        @if (true) {
          <app-card><app-probe /></app-card>
        }
      `,
    })
    class Page {}

    // Only a block or template *between* the tags counts, not one around the whole card.
    expect(await textOf(Page)).toBe('fromroot;private;private;fromroot;');
  });

  it('a template written outside the tags searches from the page, or from the outlet', async () => {
    @Component({
      selector: 'app-card',
      imports: [NgTemplateOutlet],
      viewProviders: [{ provide: THEME, useValue: 'private' }],
      template: `
        <ng-container *ngTemplateOutlet="row()!" />
        <ng-container *ngTemplateOutlet="row()!; injector: 'outlet'" />
      `,
    })
    class Card {
      readonly row = input<TemplateRef<unknown>>();
    }

    @Component({
      imports: [Card, Probe],
      template: '<ng-template #row><app-probe /></ng-template><app-card [row]="row" />',
    })
    class Page {}

    expect(await textOf(Page)).toBe('fromroot;private;');
  });

  it('projected content cannot find a service that only viewProviders has', () => {
    @Service({ autoProvided: false })
    class Tabs {}

    @Component({ selector: 'app-tab', template: '' })
    class Tab {
      readonly tabs = inject(Tabs);
    }

    @Component({ selector: 'app-tabs', viewProviders: [Tabs], template: '<ng-content />' })
    class TabList {}

    @Component({ imports: [TabList, Tab], template: '<app-tabs><app-tab /></app-tabs>' })
    class Page {}

    expect(() => TestBed.createComponent(Page)).toThrowError(/NG0201/);
  });
});
