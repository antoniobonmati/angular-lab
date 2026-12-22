// What "In depth" says about Angular, checked against the installed version.
import {
  Component,
  createComponent,
  createEnvironmentInjector,
  DestroyRef,
  EnvironmentInjector,
  inject,
  InjectionToken,
  OnDestroy,
  Service,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, RouterFeatures, withAutoCleanupInjectors } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

let goodbyes: string[];

@Service()
class Recorder implements OnDestroy {
  constructor() {
    inject(DestroyRef).onDestroy(() => goodbyes.push('callback'));
  }

  ngOnDestroy(): void {
    goodbyes.push('hook');
  }
}

const VALUE = new InjectionToken<OnDestroy>('VALUE');
const value: OnDestroy = { ngOnDestroy: () => goodbyes.push('value') };

@Component({ template: '', providers: [Recorder] })
class NeverAsks {}

@Component({ template: '', providers: [{ provide: VALUE, useValue: value }] })
class ValueOwner {
  readonly value = inject(VALUE);
}

@Component({ template: '' })
class Page {
  readonly recorder = inject(Recorder);
}

@Component({ template: '' })
class Elsewhere {}

const environment = () => TestBed.inject(EnvironmentInjector);

describe('When does an instance die?: in depth', () => {
  beforeEach(() => (goodbyes = []));

  it('a provider nothing injected has nothing to destroy', () => {
    createComponent(NeverAsks, { environmentInjector: environment() }).destroy();

    expect(goodbyes).toEqual([]);
  });

  it('a useValue object gets no ngOnDestroy from a component', () => {
    createComponent(ValueOwner, { environmentInjector: environment() }).destroy();

    expect(goodbyes).toEqual([]);
  });

  it('a useValue object gets ngOnDestroy from an environment injector, once injected', () => {
    const providers = [{ provide: VALUE, useValue: value }];
    createEnvironmentInjector(providers, environment()).destroy();
    expect(goodbyes).toEqual([]);

    const asked = createEnvironmentInjector(providers, environment());
    asked.get(VALUE);
    asked.destroy();

    expect(goodbyes).toEqual(['value']);
  });

  it('DestroyRef says whether the instance is gone', () => {
    const fixture = TestBed.createComponent(Elsewhere);
    const destroyRef = fixture.componentRef.injector.get(DestroyRef);
    expect(destroyRef.destroyed).toBe(false);

    fixture.destroy();

    expect(destroyRef.destroyed).toBe(true);
  });

  async function visitAndLeave(...features: RouterFeatures[]) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'page', component: Page, providers: [Recorder] },
            { path: 'elsewhere', component: Elsewhere },
          ],
          ...features,
        ),
      ],
    });
    const harness = await RouterTestingHarness.create('/page');
    await harness.navigateByUrl('/elsewhere');
    await harness.fixture.whenStable();
  }

  it('leaving a route does not destroy its service', async () => {
    await visitAndLeave();

    expect(goodbyes).toEqual([]);
  });

  it('with withAutoCleanupInjectors() it does', async () => {
    await visitAndLeave(withAutoCleanupInjectors());

    expect(goodbyes).toEqual(['hook', 'callback']);
  });
});
