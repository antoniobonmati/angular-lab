import { Component, inject, Injector, input, signal } from '@angular/core';
import { BuildIt } from '../../lesson/build-it';
import { CodeSample } from '../../lesson/code-sample';
import { Experiment } from '../../lesson/experiment';
import { Progress } from '../../progress';
import { API_URL, CREATED, OrdersApi, OrderStore } from './chain';

interface Attempt {
  /** The classes whose constructor finished. */
  readonly created: readonly string[];
  /** The message of the error that was caught, or nothing. */
  readonly message: string;
}

@Component({
  selector: 'app-read-the-error-find-the-cause',
  imports: [BuildIt, CodeSample, Experiment],
  templateUrl: './read-the-error-find-the-cause.html',
  styleUrls: ['../../lesson/lesson.css', './read-the-error-find-the-cause.css'],
})
export class ReadTheErrorFindTheCause {
  readonly slug = input.required<string>();

  private readonly progress = inject(Progress);

  protected readonly provided = signal(false);
  protected readonly guess = signal<number | null>(null);
  protected readonly result = signal<({ guess: number; count: number } & Attempt) | null>(null);

  protected setProvided(provided: boolean): void {
    this.provided.set(provided);
    this.guess.set(null);
    this.result.set(null);
  }

  protected run(): void {
    const guess = this.guess();
    if (guess === null) return;
    const attempt = this.askForTheStore();
    this.result.set({ guess, count: attempt.created.length, ...attempt });
    this.progress.complete(this.slug());
  }

  /** A real injector, asked for a real store. */
  private askForTheStore(): Attempt {
    const created: string[] = [];
    const injector = Injector.create({
      name: 'the page',
      providers: [
        OrderStore,
        OrdersApi,
        { provide: CREATED, useValue: created },
        ...(this.provided() ? [{ provide: API_URL, useValue: '/api' }] : []),
      ],
    });
    try {
      injector.get(OrderStore);
      return { created, message: '' };
    } catch (error) {
      return { created, message: (error as Error).message };
    }
  }

  // From chain.ts, which the demo runs.
  protected readonly chainCode = `export const API_URL = new InjectionToken<string>('API_URL');
/** The names of what has been built, written down by each constructor. */
export const CREATED = new InjectionToken<string[]>('CREATED');

@Service({ autoProvided: false })
export class OrdersApi {
  readonly url = inject(API_URL);

  constructor() {
    inject(CREATED).push('OrdersApi');
  }
}

@Service({ autoProvided: false })
export class OrderStore {
  readonly api = inject(OrdersApi);

  constructor() {
    inject(CREATED).push('OrderStore');
  }
}`;

  // Copied from the browser console under `ng serve`, broken into lines here.
  protected readonly servedMessage = `NG0201: No provider found for \`InjectionToken API_URL\`.
Source: the page.
Path: _OrderStore -> _OrdersApi -> InjectionToken API_URL.
Find more at https://v22.angular.dev/errors/NG0201`;

  // Copied from the console of the same code after `ng build`.
  protected readonly builtMessage = `NG0201`;

  // The "Now build it" solution: the files in solution/, which run with the other tests.
  protected readonly solutionStore = `// shop-name.ts
import { inject, InjectionToken, Service } from '@angular/core';

export const SHOP_NAME = new InjectionToken<string>('SHOP_NAME');

@Service()
export class TitleStore {
  readonly title = inject(SHOP_NAME);
}`;

  protected readonly solutionApp = `// app.ts
import { Component, inject } from '@angular/core';
import { TitleStore } from './shop-name';

@Component({
  selector: 'app-root',
  template: '<h1>{{ shop.title }}</h1>',
})
export class App {
  protected readonly shop = inject(TitleStore);
}`;

  protected readonly solutionFix = `// shop-name.provider.ts
import { SHOP_NAME } from './shop-name';

// The fix: add this to the providers in app.config.ts.
export const shopName = { provide: SHOP_NAME, useValue: 'The corner bookshop' };`;
}
