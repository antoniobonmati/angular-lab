import { Component, inject, Injector, viewChild, ViewContainerRef } from '@angular/core';
import { THEME, Toast } from './toast';

@Component({
  selector: 'app-alert-panel',
  providers: [{ provide: THEME, useValue: 'calm' }],
  template: `
    <button type="button" (click)="open()">Show alert</button>
    <ng-container #slot />
  `,
})
export class AlertPanel {
  private readonly slot = viewChild.required('slot', { read: ViewContainerRef });
  private readonly injector = inject(Injector);

  protected open(): void {
    this.slot().createComponent(Toast, {
      injector: Injector.create({
        providers: [{ provide: THEME, useValue: 'alert' }],
        parent: this.injector,
      }),
    });
  }
}
