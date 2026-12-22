import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** A line from a box up to another one. Boxes are named by their data-node attribute. */
export interface Edge {
  readonly from: string;
  readonly to: string;
}

/** A step of a lookup, drawn in the colour of the instance that answered. */
export interface Lookup extends Edge {
  readonly instance: number;
}

interface Box {
  readonly middle: number;
  readonly top: number;
  readonly bottom: number;
}

/** Draws the lines between the boxes given as content, and traces lookups over them. */
@Component({
  selector: 'app-injector-tree',
  host: { role: 'region', 'aria-label': 'Injector tree' },
  template: `
    <svg aria-hidden="true">
      @for (edge of edges(); track $index) {
        <path class="edge" [attr.d]="line(edge)" />
      }
      @for (lookup of lookups(); track lookup) {
        <path
          class="trace"
          pathLength="1"
          [attr.data-instance]="lookup.instance"
          [style.animation-delay.s]="$index * 0.55"
          [attr.d]="line(lookup)"
        />
      }
    </svg>
    <ng-content />
  `,
  styleUrl: './injector-tree.css',
})
export class InjectorTree {
  readonly edges = input.required<readonly Edge[]>();
  readonly lookups = input<readonly Lookup[]>([]);

  private readonly boxes = signal<ReadonlyMap<string | undefined, Box>>(new Map());

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    // Measuring needs a real page, so this never runs on the server.
    afterNextRender(() => {
      const nodes = [...host.querySelectorAll<HTMLElement>('[data-node]')];
      // Also fires once at the start, and again when the window or a box changes size.
      const observer = new ResizeObserver(() => this.boxes.set(measure(nodes)));
      for (const element of [host, ...nodes]) observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected line({ from, to }: Edge): string {
    const child = this.boxes().get(from);
    const parent = this.boxes().get(to);
    if (!child || !parent) return '';
    const bend = (parent.bottom + child.top) / 2;
    return `M${child.middle} ${child.top}C${child.middle} ${bend} ${parent.middle} ${bend} ${parent.middle} ${parent.bottom}`;
  }
}

// Offsets are relative to the host and ignore the boxes' own animations.
function measure(nodes: readonly HTMLElement[]): Map<string | undefined, Box> {
  return new Map(
    nodes.map((node) => [
      node.dataset['node'],
      {
        middle: node.offsetLeft + node.offsetWidth / 2,
        top: node.offsetTop,
        bottom: node.offsetTop + node.offsetHeight,
      },
    ]),
  );
}
