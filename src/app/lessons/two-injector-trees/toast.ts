import { Component, inject, InjectionToken } from '@angular/core';

export const THEME = new InjectionToken<string>('THEME');

@Component({
  selector: 'app-toast',
  template: '<p>Theme: {{ theme }}</p>',
})
export class Toast {
  protected readonly theme = inject(THEME);
}
