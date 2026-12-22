import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Route,
  RouterFeatures,
  RouterOutlet,
  withAutoCleanupInjectors,
} from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CartStore, InstanceNumbers } from './cart-store';
import { CartPanel, CartPanelWithOwnStore, DemoHeader } from './cart-users';

// The same facts as the lesson's demo, with real Route.providers and the real router.

@Component({
  selector: 'app-test-shop',
  imports: [CartPanel],
  template: '<app-cart-panel name="A" /><app-cart-panel name="B" />',
})
class Shop {}

@Component({
  selector: 'app-test-own-shop',
  imports: [CartPanelWithOwnStore],
  template: '<app-cart-panel-own name="A" /><app-cart-panel-own name="B" />',
})
class ShopWithOwnStores {}

@Component({
  selector: 'app-test-elsewhere',
  template: '',
})
class Elsewhere {}

@Component({
  selector: 'app-test-item',
  providers: [CartStore],
  template: '',
})
class Item {
  readonly cart = inject(CartStore);
}

// A lifecycle hook is how Angular tells a service that its injector is gone. It has to exist
// before a component that provides the store is first built.
const destroyed: CartStore[] = [];

beforeAll(() => {
  Object.assign(CartStore.prototype, {
    ngOnDestroy(this: CartStore) {
      destroyed.push(this);
    },
  });
});

afterAll(() => delete (CartStore.prototype as { ngOnDestroy?: unknown }).ngOnDestroy);

async function visit(routes: Route[], url: string, ...features: RouterFeatures[]) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes, ...features), InstanceNumbers],
  });
  const harness = await RouterTestingHarness.create(url);
  const carts = () =>
    harness.routeDebugElement!.children.map((child) => (child.componentInstance as CartPanel).cart);
  return { harness, carts };
}

describe('Route.providers with the real router', () => {
  it.each([
    { onRoute: false, onPanel: false, instances: [1, 1, 1], created: 1 },
    { onRoute: true, onPanel: false, instances: [1, 2, 2], created: 2 },
    { onRoute: false, onPanel: true, instances: [1, 2, 3], created: 3 },
    { onRoute: true, onPanel: true, instances: [1, 2, 3], created: 3 },
  ])(
    'route: $onRoute, component: $onPanel gives $created instances',
    async ({ onRoute, onPanel, instances, created }) => {
      const shop: Route = {
        path: 'shop',
        component: onPanel ? ShopWithOwnStores : Shop,
        ...(onRoute && { providers: [CartStore] }),
      };
      TestBed.configureTestingModule({ providers: [provideRouter([shop]), InstanceNumbers] });
      // The header is outside the route.
      const outside = TestBed.createComponent(DemoHeader);
      outside.componentRef.setInput('name', 'Header');
      const header = outside.componentInstance.cart;
      const harness = await RouterTestingHarness.create('/shop');
      const panels = harness.routeDebugElement!.children.map(
        (child) => (child.componentInstance as CartPanel).cart,
      );
      const carts = [header, ...panels];

      expect(carts.map((cart) => cart.instance)).toEqual(instances);
      expect(new Set(carts).size).toBe(created);
      // Nothing else was built: the next number follows the last store.
      expect(TestBed.inject(InstanceNumbers).next()).toBe(created + 1);
    },
  );
});

// Checks for the claims in the lesson's "In depth" section.
describe('how long an instance lives', () => {
  const shop = (): Route => ({ path: 'shop', component: Shop, providers: [CartStore] });
  const elsewhere: Route = { path: 'elsewhere', component: Elsewhere };

  beforeEach(() => (destroyed.length = 0));

  it('keeps a route store after leaving, and gives it back on return', async () => {
    const { harness, carts } = await visit([shop(), elsewhere], '/shop');
    const [first] = carts();
    first?.add();

    await harness.navigateByUrl('/elsewhere');
    expect(destroyed).toHaveLength(0);
    await harness.navigateByUrl('/shop');

    expect(carts()[0]).toBe(first);
    expect(carts()[0]?.count()).toBe(1);
  });

  it('destroys an unused route injector with withAutoCleanupInjectors', async () => {
    const { harness, carts } = await visit(
      [shop(), elsewhere],
      '/shop',
      withAutoCleanupInjectors(),
    );
    const [first] = carts();

    await harness.navigateByUrl('/elsewhere');
    await harness.fixture.whenStable();
    expect(destroyed).toHaveLength(1);
    expect(destroyed[0]).toBe(first);
    await harness.navigateByUrl('/shop');

    expect(carts()[0]).not.toBe(first);
  });

  it('destroys a component store with its component', async () => {
    const { harness } = await visit([{ path: 'item', component: Item }, elsewhere], '/item');
    const own = (harness.routeDebugElement!.componentInstance as Item).cart;

    await harness.navigateByUrl('/elsewhere');

    expect(destroyed).toHaveLength(1);
    expect(destroyed[0]).toBe(own);
  });

  it('reuses the component and its store when only the route parameter changes', async () => {
    const { harness } = await visit([{ path: 'items/:id', component: Item }], '/items/1');
    const panel = () => harness.routeDebugElement!.componentInstance as Item;
    const first = panel();
    first.cart.add();

    await harness.navigateByUrl('/items/2');

    expect(panel()).toBe(first);
    expect(panel().cart.count()).toBe(1);
    expect(destroyed).toHaveLength(0);
  });

  it('lets a component above the router outlet answer before the route', async () => {
    @Component({
      selector: 'app-test-layout',
      imports: [RouterOutlet],
      providers: [CartStore],
      template: '<router-outlet />',
    })
    class Layout {}

    const { harness } = await visit([{ path: '', component: Layout, children: [shop()] }], '/shop');
    const layout = harness.routeDebugElement!;
    const panel = layout.query((element) => element.componentInstance instanceof CartPanel);

    expect((panel.componentInstance as CartPanel).cart).toBe(layout.injector.get(CartStore));
  });
});
