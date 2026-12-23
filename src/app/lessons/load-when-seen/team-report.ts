// In a file of its own, so it can be left out of the first download.
import { Component, inject } from '@angular/core';
import { Built } from './built';

@Component({
  selector: 'app-team-report',
  host: { class: 'report' },
  template: '<p><b>Team report</b></p><p>Its code arrived, and it was created.</p>',
  styleUrl: './report.css',
})
export class TeamReport {
  constructor() {
    inject(Built).add('Team');
  }
}
