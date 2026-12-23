import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-render-order',
  template: `
    <button type="button" (click)="add()">Add</button>
    <output #shown>{{ count() }}</output>
    <ol>
      @for (line of seen(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
})
export class RenderOrder {
  readonly count = signal(0);
  readonly seen = signal<readonly string[]>([]);
  private readonly shown = viewChild.required<ElementRef<HTMLElement>>('shown');
  private readonly injector = inject(Injector);

  add(): void {
    this.count.update((count) => count + 1);
    this.seen.set([]);
    this.read('in the click');
    queueMicrotask(() => this.read('in a microtask'));
    afterNextRender(() => this.read('after the render'), { injector: this.injector });
  }

  /** Notes what the page shows right now. */
  private read(when: string): void {
    const text = this.shown().nativeElement.textContent;
    this.seen.update((seen) => [...seen, `${when}: ${text}`]);
  }
}
