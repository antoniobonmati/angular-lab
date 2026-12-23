import { Component, ViewEncapsulation } from '@angular/core';

/** What to try after the last step: project a list. */
@Component({
  selector: 'app-project-ideas',
  template: `
    <h2>Ideas to go further</h2>
    <ng-content />
  `,
  styleUrl: './project-text.css',
  encapsulation: ViewEncapsulation.None,
})
export class ProjectIdeas {}
