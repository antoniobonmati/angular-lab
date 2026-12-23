import {
  ApplicationRef,
  Component,
  computed,
  DestroyRef,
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
import { settle, showServerPage, wake } from '../the-page-is-html-then-it-wakes-up/server-page';
import { boardProviders, PriceBoard } from './demo';
import { InDepth } from './in-depth';
import { BOARD_HTML } from './server-html';
import { Woken } from './woken';

interface Result {
  readonly guess: number;
  readonly press: boolean;
  /** How many cards had been created once the app had dealt with the click. */
  readonly count: number;
  readonly today: string;
  readonly shown: string;
}

@Component({
  selector: 'app-wake-only-what-changed',
  imports: [BuildIt, CodeSample, Experiment, InDepth],
  templateUrl: './wake-only-what-changed.html',
  styleUrls: ['../../lesson/lesson.css', './wake-only-what-changed.css'],
})
export class WakeOnlyWhatChanged {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private app?: ApplicationRef;
  private waking = false;
  private round = 0;

  protected readonly press = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly served = signal(false);
  /** The list the demo's application keeps of the cards it has created. */
  protected readonly woken = signal<Woken | null>(null);
  protected readonly result = signal<Result | null>(null);

  protected readonly question = computed(
    () =>
      `A server rendered three price cards, each with hydrate on interaction. ${
        this.press()
          ? 'You press the button inside the Coffee card.'
          : 'You raise the price all three show.'
      } How many of the cards wake up?`,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  protected setPress(press: boolean): void {
    this.stop();
    this.press.set(press);
    this.guess.set(null);
  }

  /** Shows the server's page, starts the app on it, clicks one thing, and counts what woke. */
  protected async run(): Promise<void> {
    const guess = this.guess();
    // One start at a time: two applications of the same name would share their kept events.
    if (guess === null || this.waking) return;
    this.stop();
    const round = this.round;
    this.progress.complete(this.slug());

    const press = this.press();
    const host = this.stage().nativeElement;
    this.served.set(true);
    showServerPage(host, BOARD_HTML);
    this.waking = true;
    const app = await wake(host, PriceBoard, boardProviders());
    const click = press ? 'app-price-card[name="Coffee"] button' : 'button.raise';
    host.querySelector<HTMLElement>(click)?.click();
    await settle(app);
    this.waking = false;
    if (round !== this.round) {
      app.destroy();
      return;
    }
    this.app = app;
    const woken = app.injector.get(Woken);
    this.woken.set(woken);
    this.result.set({
      guess,
      press,
      count: woken.names().length,
      today: host.querySelector('.today')!.textContent!,
      shown: [...host.querySelectorAll('.price')].map((price) => price.textContent).join(', '),
    });
  }

  private stop(): void {
    this.round++;
    this.app?.destroy();
    this.app = undefined;
    this.stage().nativeElement.textContent = '';
    this.served.set(false);
    this.woken.set(null);
    this.result.set(null);
  }

  protected readonly boardCode = `@Component({
  selector: 'app-price-board',
  imports: [PriceCard],
  template: \`
    <button type="button" (click)="raise()">Raise every price by 1 €</button>
    <p>Price of each today: {{ price() }} €</p>

    @defer (hydrate on interaction) {
      <app-price-card name="Tea" [price]="price()" />
    }
    <!-- the same for Coffee and Juice -->
  \`,
})
export class PriceBoard {
  protected readonly price = signal(3);
}`;

  /** The sleeping Coffee card, as text from the server's HTML, one tag to a line. */
  protected readonly cardHtml = /<app-price-card name="Coffee"[\s\S]*?<\/app-price-card>/
    .exec(BOARD_HTML)![0]
    .replaceAll('><', '>\n<');

  // The "Now build it" solution: the sources of reviews.ts and product-page.ts. build-it.spec.ts
  // renders them on the server, wakes them, and checks that this is the same code.
  protected readonly reviewsCode = `@Component({
  selector: 'app-reviews',
  template: \`
    <p>“Fresh, and not bitter.”</p>
    <button type="button" (click)="like()">Helpful ({{ likes() }})</button>
  \`,
})
export class Reviews {
  protected readonly likes = signal(0);

  constructor() {
    // Never runs on the server, so this line marks the moment the block wakes.
    afterNextRender(() => console.log('Reviews woke up'));
  }

  protected like(): void {
    this.likes.update((likes) => likes + 1);
  }
}`;

  protected readonly productCode = `@Component({
  selector: 'app-product-page',
  imports: [Reviews],
  template: \`
    <h1>Green tea</h1>
    @defer (hydrate on interaction) {
      <app-reviews />
    }
  \`,
})
export class ProductPage {}`;
}
