// One route, books/:id, whose page reads the id in three ways.
import { Component, inject, input, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  BaseRouteReuseStrategy,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
  Routes,
} from '@angular/router';
import { map } from 'rxjs';

/** Counts the pages of one run of the demo. */
@Service({ autoProvided: false })
export class PageLog {
  made = 0;
}

@Component({
  selector: 'app-book-page',
  host: { 'data-page': '' },
  template: `
    <p><b>Book page</b>, component #{{ number }}</p>
    <dl>
      <div>
        <dt>id input</dt>
        <dd data-read="input">{{ id() }}</dd>
      </div>
      <div>
        <dt>paramMap</dt>
        <dd data-read="paramMap">{{ streamId() }}</dd>
      </div>
      <div>
        <dt>snapshot, copied</dt>
        <dd data-read="snapshot">{{ snapshotId }}</dd>
      </div>
    </dl>
    <label>Note on this book <input type="text" autocomplete="off" /></label>
  `,
  styles: `
    :host {
      display: grid;
      gap: 10px;
      padding: 14px;
      border: 2px solid var(--line);
      border-radius: 14px;
    }

    dl {
      margin: 0;
    }

    dl div {
      display: flex;
      justify-content: space-between;
      gap: 12px;
    }

    dd {
      margin: 0;
      font-weight: 700;
    }

    input {
      width: 100%;
      min-height: 44px;
      padding: 8px 12px;
      border: 2px solid var(--control);
      border-radius: 10px;
      background: var(--paper);
      color: var(--ink);
      font: inherit;
    }
  `,
})
export class BookPage {
  private readonly route = inject(ActivatedRoute);

  readonly id = input.required<string>();
  protected readonly streamId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id'))),
  );
  protected readonly snapshotId = this.route.snapshot.paramMap.get('id');
  protected readonly number = ++inject(PageLog).made;
}

/** Reuses a page only while it is for the same id. */
export class NewPageForNewId extends BaseRouteReuseStrategy {
  override shouldReuseRoute(
    future: ActivatedRouteSnapshot,
    current: ActivatedRouteSnapshot,
  ): boolean {
    return super.shouldReuseRoute(future, current) && future.params['id'] === current.params['id'];
  }
}

export const bookRoutes: Routes = [{ path: 'books/:id', component: BookPage }];

@Component({
  selector: 'app-demo-books',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  host: { 'data-demo': '' },
  template: `
    <nav aria-label="Demo books">
      @for (book of [1, 2, 3]; track book) {
        <a [routerLink]="['/books', book]" routerLinkActive="active">Book {{ book }}</a>
      }
    </nav>
    <router-outlet />
  `,
  styleUrl: '../../lesson/demo-router/demo-shell.css',
})
export class DemoBooks {}
