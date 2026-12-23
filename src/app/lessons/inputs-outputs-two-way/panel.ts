import { Component, model } from '@angular/core';

@Component({
  selector: 'app-panel',
  template: `
    <button type="button" [attr.aria-expanded]="open()" (click)="toggle()">Details</button>
    @if (open()) {
      <p>Panel content</p>
    }
  `,
})
export class Panel {
  readonly open = model(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}
