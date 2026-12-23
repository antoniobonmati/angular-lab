import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';

/** Writes what is typed into the address, where the board reads it. */
@Component({
  selector: 'app-search-box',
  template: `
    <label for="search">Search the titles</label>
    <input
      #box
      id="search"
      type="search"
      autocomplete="off"
      [value]="words()"
      (input)="search(box.value)"
    />
  `,
  styles: `
    label {
      display: block;
    }

    input {
      box-sizing: border-box;
      width: min(100%, 20rem);
      min-height: 44px;
      font: inherit;
    }
  `,
})
export class SearchBox {
  readonly words = input.required<string>();
  private readonly router = inject(Router);

  protected search(words: string): void {
    void this.router.navigate([], {
      queryParams: { q: words || null },
      queryParamsHandling: 'merge',
      // One history entry for the whole search, not one for each letter.
      replaceUrl: true,
    });
  }
}
