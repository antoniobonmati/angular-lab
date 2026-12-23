import { Component, output } from '@angular/core';

@Component({
  selector: 'app-like-button',
  template: '<button type="button" (click)="liked.emit()">Like</button>',
})
export class LikeButton {
  readonly liked = output();
}
