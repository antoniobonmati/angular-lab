import { Component, computed, input } from '@angular/core';
import { Talk } from './talk';

/** One talk: its title and speakers, then whatever the parent puts inside. */
@Component({
  selector: 'app-talk',
  template: `
    <h5>{{ talk().title }}</h5>
    <p>{{ speakers() }}</p>
    <ng-content />
  `,
  styles: 'h5 { font-size: 1rem; }',
})
export class TalkItem {
  readonly talk = input.required<Talk>();
  protected readonly speakers = computed(() =>
    this.talk()
      .speakers.map((speaker) => speaker.name)
      .join(', '),
  );
}
