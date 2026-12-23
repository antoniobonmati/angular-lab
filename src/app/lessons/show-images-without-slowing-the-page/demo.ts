// A small shop page: a large banner and three covers, drawn for this lesson.
import { NgOptimizedImage } from '@angular/common';
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-shop-page',
  imports: [NgOptimizedImage],
  template: `
    <img
      ngSrc="lessons/show-images-without-slowing-the-page/banner.png"
      width="600"
      height="200"
      [priority]="priority()"
      alt="A shelf of books under a yellow lamp"
    />
    <div class="covers">
      <img
        ngSrc="lessons/show-images-without-slowing-the-page/cover-1.png"
        width="120"
        height="160"
        alt="Blue book cover with a circle"
      />
      <img
        ngSrc="lessons/show-images-without-slowing-the-page/cover-2.png"
        width="120"
        height="160"
        alt="Red book cover with a triangle"
      />
      <img
        ngSrc="lessons/show-images-without-slowing-the-page/cover-3.png"
        width="120"
        height="160"
        alt="Green book cover with a square"
      />
    </div>
  `,
  styles: `
    img {
      display: block;
      max-width: 100%;
      height: auto;
      border-radius: 10px;
    }

    .covers {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 120px));
      gap: 12px;
      margin-top: 12px;
    }
  `,
})
export class ShopPage {
  /** Whether the banner is marked as the image that matters most. */
  readonly priority = input(false);
}
