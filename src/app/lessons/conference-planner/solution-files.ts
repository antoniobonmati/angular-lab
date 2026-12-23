import { Component, input } from '@angular/core';
import { CodeSample } from '../../lesson/code-sample';
import { SolutionFile } from './code';

/** The files of one step's solution, each under its path. */
@Component({
  selector: 'app-solution-files',
  imports: [CodeSample],
  template: `
    @for (file of files(); track file.path) {
      <div>
        <h3>{{ file.path }}</h3>
        @if (file.part) {
          <p>Only what changes. “…” stands for the lines that stay.</p>
        }
        <app-code-sample [code]="file.code" [mark]="file.mark ?? ''" />
      </div>
    }
  `,
  styles: `
    /* No box of its own: the files are placed by the grid of the solution. */
    :host {
      display: contents;
    }

    div {
      display: grid;
      gap: 8px;
      min-width: 0;
    }

    h3 {
      font-size: 1rem;
      overflow-wrap: anywhere;
    }

    p {
      color: var(--soft);
      font-size: 0.85rem;
    }
  `,
})
export class SolutionFiles {
  readonly files = input.required<readonly SolutionFile[]>();
}
