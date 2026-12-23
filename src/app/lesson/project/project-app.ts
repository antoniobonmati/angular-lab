import { Component } from '@angular/core';

/** The top of a final project: the finished app, running, across the page. */
@Component({
  selector: 'app-project-app',
  template: `
    <section aria-label="The finished app">
      <h2>The finished app</h2>
      <div class="live"><ng-content /></div>
    </section>
  `,
  styles: `
    :host {
      display: block;
      margin-top: 12px;
    }

    h2 {
      font-size: 1.7rem;
    }

    .live {
      min-width: 0;
      margin-top: 12px;
      padding: clamp(16px, 3vw, 32px);
      border: 2px solid var(--line);
      border-radius: 14px;
      background: var(--paper);
    }
  `,
})
export class ProjectApp {}
