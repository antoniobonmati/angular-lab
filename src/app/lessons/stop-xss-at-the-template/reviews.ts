// One review, shown four ways.
import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

/**
 * Written here, never typed by a visitor: the only text that is trusted or written by hand.
 * Where its handler gets through, all it does is put a sentence on the page.
 */
export const REVIEW =
  '<b>Great tea!</b> <img src="data:," alt="" onerror="this.replaceWith(\'⚠ Your page ran my code\')">';

@Component({
  selector: 'app-reviews',
  template: `
    <div data-way="text">
      <p><code ngNonBindable>{{ review }}</code></p>
      <div class="box">{{ review }}</div>
    </div>
    <div data-way="html">
      <p><code>[innerHTML]</code></p>
      <div class="box" [innerHTML]="review"></div>
    </div>
    <div data-way="trusted">
      <p><code>[innerHTML]</code>, trusted</p>
      <div class="box" [innerHTML]="trusted"></div>
    </div>
    <div data-way="direct">
      <p><code>nativeElement.innerHTML</code></p>
      <div class="box" #direct></div>
    </div>
  `,
  styleUrl: './reviews.css',
})
export class Reviews {
  protected readonly review = REVIEW;
  protected readonly trusted = inject(DomSanitizer).bypassSecurityTrustHtml(REVIEW);
  private readonly direct = viewChild.required<ElementRef<HTMLElement>>('direct');

  /** Writes the review into the page without asking Angular. */
  write(): void {
    this.direct().nativeElement.innerHTML = REVIEW;
  }
}
