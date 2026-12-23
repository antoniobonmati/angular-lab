import { Component, signal } from '@angular/core';

@Component({
  selector: 'app-like-button',
  template: '<button type="button" (click)="like()">Like ({{ likes() }})</button>',
})
export class LikeButton {
  protected readonly likes = signal(0);

  protected like(): void {
    this.likes.update((likes) => likes + 1);
  }
}
