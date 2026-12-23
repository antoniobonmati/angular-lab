import { Component } from '@angular/core';
import { BoardPage } from './board/board-page';

@Component({
  selector: 'app-root',
  imports: [BoardPage],
  template: '<main><app-board-page /></main>',
})
export class App {}
