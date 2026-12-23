// The thing under test: one Clock, asked for in three places.
import { Component, inject, Service } from '@angular/core';
import { RouterOutlet, Routes } from '@angular/router';

@Service()
export class Clock {
  readonly says: string = 'the real clock';
}

/** Has no provider above it: it asks the root. */
@Component({ selector: 'app-header-clock', template: '<p data-clock>Header: {{ clock.says }}</p>' })
export class HeaderClock {
  protected readonly clock = inject(Clock);
}

/** Inside a route that provides the Clock. */
@Component({ selector: 'app-page-clock', template: '<p data-clock>Page: {{ clock.says }}</p>' })
export class PageClock {
  protected readonly clock = inject(Clock);
}

/** Provides a Clock of its own. */
@Component({
  selector: 'app-card-clock',
  providers: [Clock],
  template: '<p data-clock>Card: {{ clock.says }}</p>',
})
export class CardClock {
  protected readonly clock = inject(Clock);
}

@Component({
  selector: 'app-shop-page',
  imports: [CardClock, PageClock],
  template: '<app-page-clock /><app-card-clock />',
})
export class ShopPage {}

@Component({
  selector: 'app-shell',
  imports: [HeaderClock, RouterOutlet],
  template: '<app-header-clock /><router-outlet />',
})
export class Shell {}

export const shopRoutes: Routes = [{ path: '', providers: [Clock], component: ShopPage }];
