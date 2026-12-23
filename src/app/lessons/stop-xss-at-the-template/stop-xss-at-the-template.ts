import {
  ChangeDetectorRef,
  Component,
  ElementRef,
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
import { Reviews } from './reviews';

/** The four ways, in the order of the demo. */
const WAYS = [
  { way: 'text', name: '{{ review }}', safe: 'shown as text' },
  { way: 'html', name: '[innerHTML]', safe: 'cleaned' },
  { way: 'trusted', name: '[innerHTML], trusted', safe: 'cleaned' },
  { way: 'direct', name: 'nativeElement.innerHTML', safe: 'cleaned' },
];

interface Row {
  readonly name: string;
  readonly outcome: string;
  readonly ran: boolean;
}

@Component({
  selector: 'app-stop-xss-at-the-template',
  imports: [BuildIt, CodeSample, Experiment, InDepth, Reviews],
  templateUrl: './stop-xss-at-the-template.html',
  styleUrls: ['../../lesson/lesson.css', './stop-xss-at-the-template.css'],
})
export class StopXssAtTheTemplate {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly view = inject(ChangeDetectorRef);
  private readonly reviews = viewChild(Reviews);
  private readonly demo = viewChild<ElementRef<HTMLElement>>('demo');

  protected readonly names = WAYS.map((way) => way.name);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<{ guess: number; rows: Row[] } | null>(null);
  /** A new number draws the four boxes again; 0 draws none. */
  protected readonly round = signal(0);

  protected ran(rows: readonly Row[]): number {
    return rows.filter((row) => row.ran).length;
  }

  /**
   * Draws the four boxes and reads where the handler arrived. It reads at once: the browser runs
   * a handler a moment later, when the image fails to load.
   */
  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    this.round.update((round) => round + 1);
    this.view.detectChanges();
    this.reviews()!.write();
    const demo = this.demo()!.nativeElement;

    const rows = WAYS.map(({ way, name, safe }) => {
      const ran = demo.querySelector(`[data-way="${way}"] [onerror]`) !== null;
      return { name, ran, outcome: ran ? 'ran' : safe };
    });

    this.result.set({ guess, rows });
    this.progress.complete(this.slug());
  }

  protected readonly reviewCode = `review = '<b>Great tea!</b>'
  + '<img src="data:," onerror="…">';
trusted = inject(DomSanitizer)
  .bypassSecurityTrustHtml(this.review);`;

  protected readonly templateCode = `<div>{{ review }}</div>
<div [innerHTML]="review"></div>
<div [innerHTML]="trusted"></div>
<div #direct></div>`;

  protected readonly directCode = `this.direct().nativeElement.innerHTML = this.review;`;

  // The "Now build it" solution: the source of review-card.ts. build-it.spec.ts runs that
  // file and checks that this is the same code.
  protected readonly cardCode = `@Component({
  selector: 'app-review-card',
  template: \`
    <div [innerHTML]="review()"></div>
    <div #byHand></div>
  \`,
})
export class ReviewCard {
  readonly review = input.required<string>();
  private readonly sanitizer = inject(DomSanitizer);
  private readonly byHand = viewChild.required<ElementRef<HTMLElement>>('byHand');

  constructor() {
    afterRenderEffect(() => {
      // Writing by hand skips Angular, so ask it to clean the string first.
      const clean = this.sanitizer.sanitize(SecurityContext.HTML, this.review());
      this.byHand().nativeElement.innerHTML = clean ?? '';
    });
  }
}`;
}
