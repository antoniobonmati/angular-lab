import { NgTemplateOutlet } from '@angular/common';
import { Component, contentChild, input, signal, TemplateRef } from '@angular/core';

@Component({
  selector: 'app-lazy-panel',
  imports: [NgTemplateOutlet],
  template: `
    <button type="button" [attr.aria-expanded]="open()" (click)="toggle()">{{ title() }}</button>
    @if (open()) {
      <ng-container [ngTemplateOutlet]="body()" />
    }
  `,
})
export class LazyPanel {
  readonly title = input.required<string>();
  protected readonly body = contentChild.required(TemplateRef);
  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((open) => !open);
  }
}
