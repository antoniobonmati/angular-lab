import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval, map, take } from 'rxjs';

@Component({
  selector: 'app-upload',
  template: `
    <button type="button" (click)="upload()">Upload</button>
    <output>{{ percent() }}%</output>
    <p role="status">{{ status() }}</p>
  `,
})
export class Upload {
  protected readonly percent = signal(0);
  protected readonly status = signal('');
  private readonly destroyRef = inject(DestroyRef);

  protected upload(): void {
    if (this.status() === 'Uploading…') return;
    this.percent.set(0);
    this.status.set('Uploading…');
    // interval() stands for the progress a real upload would report.
    interval(500)
      .pipe(
        take(4),
        map((step) => (step + 1) * 25),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (percent) => this.percent.set(percent),
        complete: () => this.status.set('Done'),
      });
  }
}
