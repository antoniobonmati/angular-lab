// The reports that have been created, so the lesson can count them. A report is created only
// after its code has been downloaded.
import { Service, signal } from '@angular/core';

@Service({ autoProvided: false })
export class Built {
  readonly names = signal<readonly string[]>([]);

  add(name: string): void {
    // Sorted: which download arrives first is not the point.
    this.names.update((names) => [...names, name].sort());
  }

  reset(): void {
    this.names.set([]);
  }
}
