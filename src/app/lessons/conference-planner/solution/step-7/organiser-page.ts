import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Talk } from './talk';
import { TalkItem } from './talk-item';

@Component({
  selector: 'app-organiser-page',
  imports: [RouterLink, TalkItem],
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
        <li>
          <app-talk [talk]="talk">
            <a [routerLink]="['talks', talk.id]" [attr.aria-label]="'Edit: ' + talk.title">Edit</a>
          </app-talk>
        </li>
      }
    </ul>
  `,
  styles: 'li { margin-block: 16px; } a { display: inline-block; padding-block: 10px; }',
})
export class OrganiserPage {
  protected readonly talks = httpResource<Talk[]>(() => '/api/talks');
}
