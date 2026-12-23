import { Component, input } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { delay, of } from 'rxjs';

// of() and delay() stand for a server that takes a second.
export const teamResolver: ResolveFn<string[]> = () =>
  of(['Ada', 'Grace', 'Linus']).pipe(delay(1000));

@Component({
  selector: 'app-team-page',
  template: `
    <ul>
      @for (name of team(); track name) {
        <li>{{ name }}</li>
      }
    </ul>
  `,
})
export class TeamPage {
  readonly team = input.required<string[]>();
}
