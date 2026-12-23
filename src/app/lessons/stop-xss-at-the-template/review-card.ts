import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  SecurityContext,
  viewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-review-card',
  template: `
    <div [innerHTML]="review()"></div>
    <div #byHand></div>
  `,
})
export class ReviewCard {
  readonly review = input.required<string>();
  private readonly sanitizer = inject(DomSanitizer);
  private readonly byHand = viewChild.required<ElementRef<HTMLElement>>('byHand');

  constructor() {
    afterRenderEffect(() => {
      // Writing by hand skips Angular, so ask it to clean the string first.
      const clean = this.sanitizer.sanitize(SecurityContext.HTML, this.review());
      this.byHand().nativeElement.innerHTML = clean ?? '';
    });
  }
}
