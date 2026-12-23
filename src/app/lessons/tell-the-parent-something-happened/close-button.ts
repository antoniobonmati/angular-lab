import { Component, output } from '@angular/core';

@Component({
  selector: 'app-close-button',
  template: '<button (click)="closed.emit()" type="button" class="btn">Close</button>',
})
export class CloseButton {
  readonly closed = output();
}
