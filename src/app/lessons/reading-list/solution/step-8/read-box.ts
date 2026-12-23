import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-read-box',
  template: `
    <label>
      <input type="checkbox" [checked]="read()" (change)="toggled.emit()" />
      I have read {{ bookTitle() }}
    </label>
  `,
  styles: 'label { display: flex; align-items: center; gap: 8px; min-height: 44px; }',
})
export class ReadBox {
  readonly bookTitle = input.required<string>();
  readonly read = input.required<boolean>();
  readonly toggled = output();
}
