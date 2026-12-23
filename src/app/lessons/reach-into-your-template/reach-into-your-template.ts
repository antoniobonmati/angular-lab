import {
  afterRenderEffect,
  ChangeDetectorRef,
  Component,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { InDepth } from './in-depth';
import { Toolbar } from './toolbar';

@Component({
  selector: 'app-reach-into-your-template',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Toolbar],
  templateUrl: './reach-into-your-template.html',
  styleUrls: ['../../lesson/lesson.css', './reach-into-your-template.css'],
})
export class ReachIntoYourTemplate {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly toolbar = viewChild(Toolbar);

  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; found: number } | null>(null);
  /** A new number draws a new toolbar; 0 draws none. */
  protected readonly round = signal(0);
  /** What the toolbar's query holds now. */
  protected readonly found = signal(0);

  constructor() {
    // After each render in which the query changed: outline what it holds.
    afterRenderEffect(() => {
      const tools = this.toolbar()?.tools() ?? [];
      for (const tool of tools) tool.nativeElement.setAttribute('data-found', '');
      this.found.set(tools.length);
    });
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    this.result.set({ guess, found: this.toolbar()!.tools().length });
    this.progress.complete(this.slug());
  }

  protected readonly toolbarCode = `@Component({
  selector: 'app-toolbar',
  imports: [Help], // its template has a #tool too
  template: \`
    <button #tool>Bold</button>
    <button #tool>Italic</button>
    @if (code()) {
      <button #tool>Code</button>
    }
    <app-help />
    <ng-content />
  \`,
})
export class Toolbar {
  readonly tools = viewChildren<ElementRef>('tool');
  readonly code = signal(false);
}`;

  protected readonly pageCode = `<app-toolbar>
  <button #tool>Share</button>
</app-toolbar>`;

  // The "Now build it" solution: the source of search-bar.ts. build-it.spec.ts runs that
  // file and checks that this is the same code.
  protected readonly searchBarCode = `@Component({
  selector: 'app-search-bar',
  template: \`
    <button type="button" #opener (click)="open.set(true)">Search</button>
    @if (open()) {
      <input #box type="search" aria-label="Search" (keydown.escape)="close()" />
    }
  \`,
})
export class SearchBar {
  protected readonly open = signal(false);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');
  private readonly opener = viewChild.required<ElementRef<HTMLButtonElement>>('opener');

  constructor() {
    // Runs when the page is updated and the query holds another box.
    afterRenderEffect(() => this.box()?.nativeElement.focus());
  }

  protected close(): void {
    this.open.set(false);
    this.opener().nativeElement.focus();
  }
}`;
}
