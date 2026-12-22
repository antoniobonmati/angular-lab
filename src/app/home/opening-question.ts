import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-opening-question',
  imports: [RouterLink],
  templateUrl: './opening-question.html',
  styleUrl: './opening-question.css',
})
export class OpeningQuestion {
  protected readonly choices = [1, 2, 3];

  // Which CartStore object each user of the store receives.
  protected readonly users = [
    { name: 'Header', where: 'outside the route', instance: 1 },
    { name: 'CartPanel A', where: 'inside /shop', instance: 2 },
    { name: 'CartPanel B', where: 'inside /shop', instance: 2 },
  ];

  protected readonly answer = signal<number | null>(null);

  protected readonly verdict = computed(() => {
    const answer = this.answer();
    if (answer === 2) return 'Right, two.';
    return `It is two, not ${answer === 1 ? 'one' : 'three'}.`;
  });
}
