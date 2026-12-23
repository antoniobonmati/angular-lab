import { Component, input } from '@angular/core';

export interface LogLine {
  readonly text: string;
  /** How this line got its turn. */
  readonly ran: 'the script, a task' | 'task' | 'microtask';
}

/** The recorded lines, in order. A line that ran as a task starts a new turn of the loop. */
@Component({
  selector: 'app-run-log',
  template: `
    <ol aria-label="Log, in the order recorded" aria-live="polite">
      @for (line of lines(); track $index) {
        <li [class.task]="line.ran !== 'microtask'">
          <span class="text">{{ line.text }}</span>
          <small>{{ line.ran }}</small>
        </li>
      }
    </ol>
  `,
  styles: `
    ol {
      min-height: 17.5em;
      margin: 0;
      padding: 8px 8px 8px 40px;
      border: 2px solid var(--line);
      border-radius: 12px;
    }

    li {
      padding: 4px 8px;
      border-left: 4px solid var(--two);
    }

    li.task {
      margin-top: 6px;
      border-left-color: var(--one);
    }

    .text {
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    small {
      margin-left: 10px;
      color: var(--soft);
    }
  `,
})
export class RunLog {
  readonly lines = input.required<readonly LogLine[]>();
}
