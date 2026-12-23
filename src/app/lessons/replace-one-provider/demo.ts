// The page runs the app of shop.ts, with the fake given where the tests give it.
import { Component, inject } from '@angular/core';
import { provideRouter, Routes } from '@angular/router';
import { Clock, PageClock, Shell, shopRoutes } from './shop';

const provideFake = { provide: Clock, useValue: { says: 'the fake clock' } };

/** The card with the fake in place of its own provider, as overrideComponent() leaves it. */
@Component({
  selector: 'app-card-clock',
  // Tells it apart from the card of shop.ts, which has the same selector and template.
  host: { 'data-fake': '' },
  providers: [provideFake],
  template: '<p data-clock>Card: {{ clock.says }}</p>',
})
class FakeCardClock {
  protected readonly clock = inject(Clock);
}

@Component({
  selector: 'app-shop-page',
  host: { 'data-fake': '' },
  imports: [FakeCardClock, PageClock],
  template: '<app-page-clock /><app-card-clock />',
})
class FakeShopPage {}

/** A fake at the root, and also on the route and the card when `everywhere`. */
export function demoSetup(everywhere: boolean) {
  const routes: Routes = everywhere
    ? [{ path: '', providers: [provideFake], component: FakeShopPage }]
    : shopRoutes.map((route) => ({ ...route }));
  return { root: Shell, providers: [provideRouter(routes), provideFake], url: '/' };
}
