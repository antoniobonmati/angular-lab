import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly width = signal(2);
  protected readonly height = signal(3);
  protected readonly area = computed(() => this.width() * this.height());
}
