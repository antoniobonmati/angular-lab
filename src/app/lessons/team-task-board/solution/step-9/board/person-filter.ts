import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PEOPLE } from '../shared/task';

/** Links that choose whose tasks are shown: the choice lives in the address. */
@Component({
  selector: 'app-person-filter',
  imports: [RouterLink],
  template: `
    <nav aria-label="Whose tasks">
      @for (name of names; track name) {
        <a
          [routerLink]="[]"
          [queryParams]="{ person: name || null }"
          queryParamsHandling="merge"
          [attr.aria-current]="person() === name ? 'true' : null"
        >
          {{ name || 'Everyone' }}
        </a>
      }
    </nav>
  `,
  styles: `
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    a {
      display: inline-flex;
      align-items: center;
      min-height: 44px;
      padding-inline: 12px;
      border: 1px solid;
      border-radius: 8px;
    }

    a[aria-current] {
      border-width: 3px;
      font-weight: 700;
    }
  `,
})
export class PersonFilter {
  /** The chosen name, or '' for everyone. */
  readonly person = input.required<string>();

  protected readonly names = ['', ...PEOPLE];
}
