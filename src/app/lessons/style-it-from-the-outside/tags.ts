// The demo: one tag component, and two pages that try to give its tags a thick border.
import { Component } from '@angular/core';

@Component({
  selector: 'app-tag',
  template: `<span class="label"><ng-content /></span>`,
  styles: `
    .label {
      display: inline-block;
      padding: 4px 14px;
      border-style: solid;
      border-width: var(--tag-edge, 1px);
      border-color: var(--control);
      border-radius: 99px;
    }
  `,
})
export class Tag {}

const TAGS = `<app-tag>Paid</app-tag> <app-tag>Packed</app-tag> <app-tag>Late</app-tag>`;
const ROW = `:host { display: flex; flex-wrap: wrap; gap: 10px; }`;

@Component({
  selector: 'app-tags-inner-rule',
  imports: [Tag],
  template: TAGS,
  styles: [
    ROW,
    `
      app-tag .label {
        border-width: 4px;
      }
    `,
  ],
})
export class TagsWithInnerRule {}

@Component({
  selector: 'app-tags-variable',
  imports: [Tag],
  template: TAGS,
  styles: [
    ROW,
    `
      app-tag {
        --tag-edge: 4px;
      }
    `,
  ],
})
export class TagsWithVariable {}
