import { Component, signal } from '@angular/core';
import { TemperaturePipe } from './temperature-pipe';

@Component({
  selector: 'app-weather',
  imports: [TemperaturePipe],
  template: `
    <ul>
      @for (reading of readings; track reading) {
        <li>{{ reading | temperature: unit() }}</li>
      }
    </ul>
    <button type="button" (click)="toggle()">Change unit</button>
  `,
})
export class Weather {
  protected readonly readings = [0, 21, 30];
  protected readonly unit = signal<'C' | 'F'>('C');

  protected toggle(): void {
    this.unit.update((unit) => (unit === 'C' ? 'F' : 'C'));
  }
}
