import { Component, signal } from '@angular/core';
import { LikeButton } from './like-button/like-button';

@Component({
  selector: 'app-root',
  imports: [LikeButton],
  templateUrl: './app.html',
})
export class App {
  protected readonly likes = signal(0);

  protected add() {
    this.likes.update((likes) => likes + 1);
  }
}
