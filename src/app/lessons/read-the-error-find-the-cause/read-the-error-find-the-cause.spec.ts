/// <reference types="node" />
import { readFileSync } from 'node:fs';
import {
  createEnvironmentInjector,
  EnvironmentInjector,
  inject,
  Injector,
  Service,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { API_URL } from './chain';
import { ReadTheErrorFindTheCause } from './read-the-error-find-the-cause';

const slug = 'read-the-error-find-the-cause';

async function render() {
  const fixture = TestBed.createComponent(ReadTheErrorFindTheCause);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) => element.textContent?.trim());
  return {
    host,
    texts,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    chain: () => texts('.chain li b'),
    caught: () => host.querySelector('.caught')?.textContent?.trim() ?? '',
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

/** Class names carry a leading underscore in some builds. */
const plain = (message: string) => message.replace(/\b_(?=[A-Z])/g, '');

describe('Read the error, find the cause', () => {
  afterEach(() => localStorage.clear());

  it('shows the chain and asks for a prediction before it asks for the store', async () => {
    const lesson = await render();

    expect(lesson.texts('.chain li code')).toEqual(['OrderStore', 'OrdersApi', 'API_URL']);
    expect([lesson.chain(), lesson.caught()]).toEqual([[], '']);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('builds nothing and catches the real error when API_URL is missing', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 1. It is 0.');
    expect(lesson.chain()).toEqual(['not created', 'not created', 'nobody provides it']);
    expect(plain(lesson.caught())).toBe(
      'NG0201: No provider found for `InjectionToken API_URL`. Source: the page. ' +
        'Path: OrderStore -> OrdersApi -> InjectionToken API_URL. ' +
        'Find more at https://v22.angular.dev/errors/NG0201',
    );
  });

  it('builds both, with no error, once API_URL is provided', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 2.');
    expect(lesson.chain()).toEqual(['created', 'created', 'provided']);
    expect(lesson.caught()).toBe('');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.chain()]).toEqual(['', 0, []]);
    expect(lesson.caught()).toBe('');
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  // The copy of the message from `ng serve` must be what the run really gives.
  it('shows the development message the run throws, and the classes it came from', async () => {
    const lesson = await render();
    const shown = lesson.texts('.code code');
    await lesson.predict(0);
    await lesson.run();

    const served = shown.find((code) => code?.startsWith('NG0201: No provider'))!;
    expect(plain(served.replace(/\n/g, ' '))).toBe(plain(lesson.caught()));
    const chain = readFileSync('src/app/lessons/read-the-error-find-the-cause/chain.ts', 'utf8');
    expect(chain).toContain(shown[0]);
  });
});

// The other errors "In depth" quotes, as Angular really words them.
describe('Read the error, find the cause: the claims', () => {
  const messageOf = (run: () => unknown) => {
    try {
      run();
    } catch (error) {
      return (error as Error).message;
    }
    return 'no error';
  };

  it('quotes NG0203 as inject() outside an injection context words it', async () => {
    const lesson = await render();
    const quoted = lesson.texts('.depth .quote')[0]!;

    expect(messageOf(() => inject(API_URL))).toContain(quoted);
  });

  it('quotes NG0200 as two services that need each other word it', async () => {
    const lesson = await render();
    const quoted = lesson.texts('.depth .quote')[1]!;

    @Service({ autoProvided: false })
    class Cart {
      readonly other: unknown = inject(Injector).get(Prices);
    }
    @Service({ autoProvided: false })
    class Prices {
      readonly cart = inject(Cart);
    }
    // An app's injector has a name, and puts it in the message. The lesson leaves it out.
    const name = 'Environment Injector';
    const parent = TestBed.inject(EnvironmentInjector);
    const injector = createEnvironmentInjector([Cart, Prices], parent, name);
    const message = plain(messageOf(() => injector.get(Prices)));

    const parts = quoted.split(' … ');
    expect(parts).toHaveLength(2);
    expect(message).toContain(parts.join(` Source: ${name}. `));
  });
});
