// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createEnvironmentInjector,
  Directive,
  EnvironmentInjector,
  inject,
  InjectionToken,
  Type,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

const SIZE = new InjectionToken<string>('SIZE');

@Directive({ selector: '[appSizeSource]', providers: [{ provide: SIZE, useValue: 'neighbour' }] })
class SizeSource {}

let found: (string | null)[];

@Directive({ selector: '[appSelfProbe]' })
class SelfProbe {
  constructor() {
    found.push(inject(SIZE, { self: true, optional: true }));
  }
}

@Directive({ selector: '[appHostProbe]' })
class HostProbe {
  constructor() {
    found.push(inject(SIZE, { host: true, optional: true }));
  }
}

async function show(page: Type<unknown>) {
  const fixture = TestBed.createComponent(page);
  await fixture.whenStable();
}

describe('Where the search starts and stops: in depth', () => {
  beforeEach(() => (found = []));

  it('without optional, finding nothing is NG0201', () => {
    expect(() => TestBed.inject(SIZE)).toThrowError(/NG0201/);
  });

  it('self includes the other directives of the same element', async () => {
    @Component({
      imports: [SizeSource, SelfProbe],
      template: '<div appSizeSource appSelfProbe></div>',
    })
    class Page {}

    await show(Page);

    expect(found).toEqual(['neighbour']);
  });

  it('host stops at the component that wrote the element, not the one that shows it', async () => {
    @Component({ selector: 'app-box', template: '<ng-content />' })
    class Box {}

    @Component({
      imports: [Box, HostProbe],
      viewProviders: [{ provide: SIZE, useValue: 'writer' }],
      template: '<app-box><div appHostProbe></div></app-box>',
    })
    class Page {}

    await show(Page);

    // The search goes past Box, which only shows the element, and reaches Page.
    expect(found).toEqual(['writer']);
  });

  it('@if does not add a host of its own', async () => {
    @Component({
      imports: [HostProbe],
      viewProviders: [{ provide: SIZE, useValue: 'page' }],
      template: '@if (true) { <div appHostProbe></div> }',
    })
    class Page {}

    await show(Page);

    expect(found).toEqual(['page']);
  });

  it('host never reaches the app’s providers', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: SIZE, useValue: 'app' }] });

    @Component({ imports: [HostProbe], template: '<div appHostProbe></div>' })
    class Page {}

    await show(Page);

    expect(found).toEqual([null]);
  });

  it('skipSelf finds the parent of the same kind', async () => {
    const depths: number[] = [];

    @Directive({ selector: '[appMenu]' })
    class Menu {
      private readonly parent: Menu | null = inject(Menu, { skipSelf: true, optional: true });
      readonly depth: number = this.parent ? this.parent.depth + 1 : 0;

      constructor() {
        depths.push(this.depth);
      }
    }

    @Component({ imports: [Menu], template: '<ul appMenu><ul appMenu></ul></ul>' })
    class Page {}

    await show(Page);

    expect(depths).toEqual([0, 1]);
  });

  it('in an environment injector, self stays in that injector', () => {
    const parent = createEnvironmentInjector(
      [{ provide: SIZE, useValue: 'parent' }],
      TestBed.inject(EnvironmentInjector),
    );
    const child = createEnvironmentInjector([], parent);

    expect(child.get(SIZE, null, { self: true, optional: true })).toBeNull();
    expect(child.get(SIZE)).toBe('parent');
  });
});
