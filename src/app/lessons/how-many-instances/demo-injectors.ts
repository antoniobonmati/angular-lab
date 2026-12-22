import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { CartStore, InstanceNumbers } from './cart-store';

/**
 * The demo's own root and /shop route. The router builds a route's injector the same way:
 * createEnvironmentInjector(route.providers, parent).
 */
export function createDemoInjectors(parent: EnvironmentInjector, onRoute: boolean) {
  // A new root for every run, so the numbering starts at #1.
  const root = createEnvironmentInjector([InstanceNumbers, CartStore], parent, 'Demo root');
  const route = createEnvironmentInjector(onRoute ? [CartStore] : [], root, 'Demo /shop route');
  return {
    root,
    route,
    destroy(): void {
      route.destroy();
      root.destroy();
    },
  };
}
