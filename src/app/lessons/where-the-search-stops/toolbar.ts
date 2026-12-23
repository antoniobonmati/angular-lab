import { Component } from '@angular/core';
import { Hint, HINT_SIZE } from './hint';

@Component({
  selector: 'app-toolbar',
  imports: [Hint],
  viewProviders: [{ provide: HINT_SIZE, useValue: 'small' }],
  template: '<button type="button" appHint>Save</button>',
})
export class Toolbar {}
