import { Component, DestroyRef, inject } from '@angular/core';

@Component({
  selector: 'app-close-on-leave',
  template: '<p>The connection is open while this page is shown.</p>',
})
export class CloseOnLeave {
  constructor() {
    const source = new EventSource('http://localhost:4300/orders/stream');
    inject(DestroyRef).onDestroy(() => source.close());
  }
}
