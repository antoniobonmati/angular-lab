import { ActivatedRouteSnapshot, withViewTransitions } from '@angular/router';

/** The route entry of the page an address shows, however deep. */
function page(route: ActivatedRouteSnapshot) {
  while (route.firstChild) route = route.firstChild;
  return route.routeConfig;
}

export const pageTransitions = withViewTransitions({
  skipInitialTransition: true,
  onViewTransitionCreated: ({ transition, from, to }) => {
    if (page(from) === page(to)) transition.skipTransition();
  },
});
