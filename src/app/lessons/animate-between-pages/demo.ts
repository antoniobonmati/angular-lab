// A small gallery with the router's view transitions, counting the ones that really play.
import { Component, computed, inject, input, Service } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  Routes,
  ViewTransitionInfo,
} from '@angular/router';

/** The transitions of one run of the demo. */
@Service({ autoProvided: false })
export class TransitionLog {
  started = 0;
  skipped = 0;
  latest?: ViewTransition;
}

/** The route entry of the page an address shows. */
function page(route: ActivatedRouteSnapshot) {
  return route.firstChild?.routeConfig;
}

export const countTransitions =
  (onlyNewPages: boolean) =>
  ({ transition, from, to }: ViewTransitionInfo): void => {
    const log = inject(TransitionLog);
    log.started++;
    log.latest = transition;
    if (onlyNewPages && page(from) === page(to)) {
      transition.skipTransition();
      log.skipped++;
    }
  };

const PAGE = `
  :host {
    display: grid;
    gap: 10px;
    padding: 14px;
    border: 2px solid var(--line);
    border-radius: 14px;
    background: var(--paper);
  }

  .photo {
    display: grid;
    place-items: center;
    width: 100px;
    height: 100px;
    border-radius: 14px;
    background: var(--one);
    color: var(--paper);
    font-size: 2rem;
    font-weight: 700;
    view-transition-name: lesson-photo;
  }

  .photo.second {
    justify-self: end;
    background: var(--three);
  }

  .photo.zoom {
    width: 160px;
    height: 160px;
  }
`;

@Component({
  selector: 'app-photo-page',
  host: { 'data-page': '' },
  template: `
    <p>
      <b>Photo {{ id() }}</b
      >{{ zoom() ? ', zoomed' : '' }}
    </p>
    <div class="photo" [class.second]="second()" [class.zoom]="zoom()" aria-hidden="true">
      {{ id() }}
    </div>
  `,
  styles: PAGE,
})
export class PhotoPage {
  readonly id = input.required<string>();
  readonly zoom = input<string>();
  protected readonly second = computed(() => this.id() === '2');
}

@Component({
  selector: 'app-about-page',
  host: { 'data-page': '' },
  template: '<p><b>About</b> this gallery: two photos.</p>',
  styles: PAGE,
})
export class AboutPage {}

export const galleryRoutes: Routes = [
  { path: 'photos/:id', component: PhotoPage },
  { path: 'about', component: AboutPage },
];

@Component({
  selector: 'app-demo-gallery',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  host: { 'data-demo': '' },
  template: `
    <nav aria-label="Demo gallery">
      <a routerLink="/photos/1" routerLinkActive="active">Photo 1</a>
      <a routerLink="/photos/2" routerLinkActive="active">Photo 2</a>
      <a routerLink="/about" routerLinkActive="active">About</a>
    </nav>
    <router-outlet />
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class DemoGallery {}
