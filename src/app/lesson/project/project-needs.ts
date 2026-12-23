import { Component, ViewEncapsulation } from '@angular/core';

/** What the finished app does: project a list. */
@Component({
  selector: 'app-project-needs',
  template: `
    <h2>What it must do</h2>
    <ng-content />
  `,
  styleUrl: './project-text.css',
  encapsulation: ViewEncapsulation.None,
})
export class ProjectNeeds {}
