import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class DraftStore {
  readonly title = signal('');
}
