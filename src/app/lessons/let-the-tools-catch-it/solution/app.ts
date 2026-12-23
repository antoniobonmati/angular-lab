import { Component } from '@angular/core';
import { Stars } from './stars';

@Component({
  selector: 'app-root',
  imports: [Stars],
  template: `<app-stars [rating]="4" />`,
})
export class App {}
