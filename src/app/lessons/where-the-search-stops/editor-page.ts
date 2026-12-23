import { Component } from '@angular/core';
import { Hint } from './hint';
import { Toolbar } from './toolbar';

@Component({
  selector: 'app-editor-page',
  imports: [Hint, Toolbar],
  template: `
    <app-toolbar />
    <button type="button" appHint>Help</button>
  `,
})
export class EditorPage {}
