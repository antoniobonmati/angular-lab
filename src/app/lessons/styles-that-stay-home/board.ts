import { Component } from '@angular/core';
import { Card } from './card';

@Component({
  selector: 'app-board',
  imports: [Card],
  template: `
    <p>I am written by the board.</p>
    <p>So am I.</p>
    <app-card />
  `,
})
export class Board {}
