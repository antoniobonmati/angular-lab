import { Component, inject } from '@angular/core';
import { Logger } from './logger';

@Component({
  selector: 'app-save-button',
  template: '<button type="button" (click)="save()">Save</button>',
})
export class SaveButton {
  private readonly logger = inject(Logger);

  protected save(): void {
    this.logger.log('Report saved');
  }
}
