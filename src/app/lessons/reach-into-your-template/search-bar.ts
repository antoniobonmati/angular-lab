import { afterRenderEffect, Component, ElementRef, signal, viewChild } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  template: `
    <button type="button" #opener (click)="open.set(true)">Search</button>
    @if (open()) {
      <input #box type="search" aria-label="Search" (keydown.escape)="close()" />
    }
  `,
})
export class SearchBar {
  protected readonly open = signal(false);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');
  private readonly opener = viewChild.required<ElementRef<HTMLButtonElement>>('opener');

  constructor() {
    // Runs when the page is updated and the query holds another box.
    afterRenderEffect(() => this.box()?.nativeElement.focus());
  }

  protected close(): void {
    this.open.set(false);
    this.opener().nativeElement.focus();
  }
}
