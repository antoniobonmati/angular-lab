import { Component } from '@angular/core';

@Component({
  selector: 'app-buttons',
  template: `
    <button disabled="false" type="button" class="btn">One</button>
    <button [disabled]="false" type="button" class="btn">Two</button>
    <button [attr.disabled]="false" type="button" class="btn">Three</button>
  `,
})
export class Buttons {}
