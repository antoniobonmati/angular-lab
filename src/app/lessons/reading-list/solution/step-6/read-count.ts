import { Component, inject } from '@angular/core';
import { Library } from './library';

@Component({
  selector: 'app-read-count',
  template: '<p>You have read {{ library.readCount() }} of {{ library.books().length }}.</p>',
})
export class ReadCount {
  protected readonly library = inject(Library);
}
