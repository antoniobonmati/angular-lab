import { Component, computed, signal } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly guests = signal(['Ana', 'Ben']);
  protected readonly count = computed(() => this.guests().length);

  protected invite() {
    this.guests.update((guests) => [...guests, 'Carla']);
  }
}
