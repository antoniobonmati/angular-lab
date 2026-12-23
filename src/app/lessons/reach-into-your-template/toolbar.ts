// A toolbar that asks for every element marked #tool in its own template.
import { Component, ElementRef, signal, viewChildren } from '@angular/core';

@Component({
  selector: 'app-help',
  template: '<button type="button" class="btn tool" #tool>Help</button>',
})
export class Help {}

@Component({
  selector: 'app-toolbar',
  imports: [Help],
  template: `
    <div class="row">
      <button type="button" class="btn tool" #tool>Bold</button>
      <button type="button" class="btn tool" #tool>Italic</button>
      @if (code()) {
        <button type="button" class="btn tool" #tool>Code</button>
      }
      <app-help />
      <ng-content />
    </div>
    <div class="row">
      <button type="button" class="show-code" [attr.aria-pressed]="code()" (click)="toggle()">
        Show the Code button
      </button>
      <button type="button" class="focus-last" (click)="focusLast()">
        Focus the last one found
      </button>
    </div>
  `,
  styleUrl: './toolbar.css',
})
export class Toolbar {
  readonly tools = viewChildren<ElementRef<HTMLButtonElement>>('tool');
  protected readonly code = signal(false);

  protected toggle(): void {
    this.code.update((code) => !code);
  }

  protected focusLast(): void {
    this.tools().at(-1)?.nativeElement.focus();
  }
}
