import {
  ApplicationRef,
  ChangeDetectorRef,
  Component,
  computed,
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
import { MarkCard, PlainCard, SignalCard, ZoneCard } from './demo';
import { InDepth } from './in-depth';

interface Result {
  readonly guess: number;
  readonly look: boolean;
  /** For each card, what its class holds and what its template shows. */
  readonly cards: readonly { title: string; inClass: string; onScreen: string }[];
  readonly count: number;
}

@Component({
  selector: 'app-renders-without-zones',
  imports: [BuildIt, CodeSample, Experiment, InDepth, MarkCard, PlainCard, SignalCard, ZoneCard],
  templateUrl: './renders-without-zones.html',
  styleUrls: ['../../lesson/lesson.css', './renders-without-zones.css'],
})
export class RendersWithoutZones {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly app = inject(ApplicationRef);
  private readonly view = inject(ChangeDetectorRef);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly plainCard = viewChild(PlainCard);
  private readonly zoneCard = viewChild(ZoneCard);
  private readonly markCard = viewChild(MarkCard);
  private readonly signalCard = viewChild(SignalCard);
  private round = 0;

  protected readonly look = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly shown = signal(false);
  protected readonly result = signal<Result | null>(null);

  protected readonly question = computed(
    () =>
      `Four cards get the same news from a timer, and each writes it down its own way. ${
        this.look() ? 'Then you press a button in each card. ' : ''
      }How many show “Delivered”?`,
  );

  protected setLook(look: boolean): void {
    this.round++;
    this.look.set(look);
    this.guess.set(null);
    this.shown.set(false);
    this.result.set(null);
  }

  /** Makes four new cards, lets their timers fire, and reads what their templates show. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    if (guess === null) return;
    const round = ++this.round;
    const look = this.look();
    this.progress.complete(this.slug());
    this.result.set(null);
    this.shown.set(false);
    this.view.detectChanges();
    this.shown.set(true);
    this.view.detectChanges();

    const cards = [this.plainCard()!, this.zoneCard()!, this.markCard()!, this.signalCard()!];
    await Promise.all(cards.map((card) => card.deliver()));
    // Every render that was asked for has happened once the application is stable.
    await this.app.whenStable();
    if (round !== this.round) return;
    const stage = this.stage().nativeElement;
    if (look) {
      stage.querySelectorAll('button').forEach((button) => button.click());
      await this.app.whenStable();
      if (round !== this.round) return;
    }

    const screen = [...stage.querySelectorAll('output')].map((output) => output.textContent!);
    this.result.set({
      guess,
      look,
      cards: cards.map((card, index) => ({
        title: card.title,
        inClass: card.status,
        onScreen: screen[index],
      })),
      count: screen.filter((text) => text === 'Delivered').length,
    });
  }

  protected readonly staleCode = `// The field changes. Nothing tells Angular.
setTimeout(() => (this.status = 'Delivered'));

// The way to tell it, with Zone.js. Here it only calls your function.
setTimeout(() => this.zone.run(() => (this.status = 'Delivered')));`;

  protected readonly toldCode = `// A signal the template reads tells Angular by itself.
readonly news = signal('On its way');
setTimeout(() => this.news.set('Delivered'));

// Or keep the field, and say that the view must be checked.
setTimeout(() => {
  this.status = 'Delivered';
  this.view.markForCheck();
});`;

  // The "Now build it" solution: the source of delivery.ts. build-it.spec.ts runs that file and
  // checks that this is the same code.
  protected readonly deliveryCode = `@Component({
  selector: 'app-delivery',
  template: \`
    <button type="button" (click)="order()">Order</button>
    <p>{{ status() }}</p>
  \`,
})
export class Delivery {
  protected readonly status = signal('Nothing ordered');

  protected order(): void {
    this.status.set('On its way');
    setTimeout(() => this.status.set('Delivered'), 1000);
  }
}`;
}
