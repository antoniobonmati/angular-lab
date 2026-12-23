import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-organiser-page',
  imports: [TalkItem],
  template: `
    <h4>Organiser area</h4>
    <p role="status">
      @if (talks.isLoading()) {
        Loading…
      } @else if (talks.error()) {
        Could not load the talks.
      }
    </p>
    <ul>
      @for (talk of talks.hasValue() ? talks.value() : []; track talk.id) {
        <li><app-talk [talk]="talk" /></li>
      }
    </ul>
  `,
  styles: 'li { margin-block: 16px; }',
})
export class OrganiserPage {
  protected readonly talks = httpResource<Talk[]>(() => '/api/talks');
}
