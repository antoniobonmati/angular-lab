import { Component, signal } from '@angular/core';
import { DayPage } from './day-page';
import { PlannerStore } from './planner-store';

@Component({
  selector: 'app-root',
  imports: [DayPage],
  providers: [PlannerStore],
  template: `
    <h3>Conference planner</h3>
    <button type="button" (click)="day.set(1)">Day 1</button>
    <button type="button" (click)="day.set(2)">Day 2</button>
    <app-day-page [day]="day()" />
  `,
  styles: 'button { margin-right: 8px; font: inherit; min-height: 44px; }',
})
export class App {
  protected readonly day = signal(1);
}
