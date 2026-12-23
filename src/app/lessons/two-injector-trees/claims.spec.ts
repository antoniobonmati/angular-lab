// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createComponent,
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  Injectable,
  InjectionToken,
  Injector,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

const SIZE = new InjectionToken<string>('SIZE');

@Injectable({ providedIn: 'root' })
class Ruler {
  readonly size = inject(SIZE, { optional: true });
}

@Component({ template: '' })
class Probe {
  readonly size = inject(SIZE, { optional: true });
  readonly ruler = inject(Ruler);
}

@Component({
  providers: [{ provide: SIZE, useValue: 'card' }],
  template: '<ng-container #slot />',
})
class Card {
  readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  readonly injector = inject(Injector);
}

async function card() {
  const fixture = TestBed.createComponent(Card);
  await fixture.whenStable();
  return fixture.componentInstance;
}

const environment = () =>
  createEnvironmentInjector(
    [{ provide: SIZE, useValue: 'environment' }],
    TestBed.inject(EnvironmentInjector),
  );

describe('Two injector trees: in depth', () => {
  it('a root service does not see the card, even when the badge under it asks', async () => {
    const { slot } = await card();

    const probe = slot().createComponent(Probe).instance;

    expect(probe.size).toBe('card');
    expect(probe.ruler.size).toBeNull();
  });

  it('the createComponent function has no element parent unless you pass one', async () => {
    const { injector } = await card();

    const alone = createComponent(Probe, { environmentInjector: environment() }).instance;
    const under = createComponent(Probe, {
      environmentInjector: environment(),
      elementInjector: injector,
    }).instance;

    expect(alone.size).toBe('environment');
    expect(under.size).toBe('card');
  });

  it('the injector option takes the card’s place', async () => {
    const { slot } = await card();

    const probe = slot().createComponent(Probe, {
      injector: Injector.create({ providers: [] }),
      environmentInjector: environment(),
    }).instance;

    expect(probe.size).toBe('environment');
  });

  it('a token nobody has ends in NG0201', () => {
    const missing = new InjectionToken<string>('MISSING');

    expect(() => TestBed.inject(missing)).toThrowError(/NG0201/);
    expect(TestBed.inject(missing, null, { optional: true })).toBeNull();
  });
});
