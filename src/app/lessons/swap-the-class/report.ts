import { Component, inject } from '@angular/core';
import { FileLogger, Logger } from './logger';
import { SaveButton } from './save-button';

@Component({
  selector: 'app-report',
  imports: [SaveButton],
  providers: [{ provide: Logger, useExisting: FileLogger }],
  template: `
    <app-save-button />
    <ul>
      @for (line of file.lines(); track $index) {
        <li>{{ line }}</li>
      }
    </ul>
  `,
})
export class Report {
  protected readonly file = inject(FileLogger);
}
