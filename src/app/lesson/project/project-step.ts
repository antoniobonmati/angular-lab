import { Component, input, ViewEncapsulation } from '@angular/core';

/**
 * One step of a final project, numbered by its place on the page: what to build, how to know it
 * works, and a solution in a native details element, so it opens without JavaScript. The slots
 * are those of app-build-it: [task], [done-when] and [solution].
 */
@Component({
  selector: 'app-project-step',
  template: `
    <h2>{{ heading() }}</h2>
    <div class="task"><ng-content select="[task]" /></div>
    <p class="done"><b>You are done when:</b>&ngsp;<ng-content select="[done-when]" /></p>
    <details>
      <summary>Show a solution</summary>
      <div class="solution"><ng-content select="[solution]" /></div>
    </details>
  `,
  styleUrls: ['./project-text.css', './project-step.css'],
  encapsulation: ViewEncapsulation.None,
})
export class ProjectStep {
  readonly heading = input.required<string>();
}
