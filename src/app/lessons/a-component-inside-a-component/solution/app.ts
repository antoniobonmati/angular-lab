import { Component } from '@angular/core';
import { Tip } from './tip/tip';

@Component({
  selector: 'app-root',
  imports: [Tip],
  templateUrl: './app.html',
})
export class App {}
