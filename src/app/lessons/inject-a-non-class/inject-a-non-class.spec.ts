import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { InjectANonClass } from './inject-a-non-class';

async function render() {
  const fixture = TestBed.createComponent(InjectANonClass);
  fixture.componentRef.setInput('slug', 'inject-a-non-class');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  return {
    provideFormat: () => click('input[type="checkbox"]'),
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: () => click('.run'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '',
    currency: () => clean(host.querySelector('[data-currency]')),
    prices: () => [...host.querySelectorAll('[data-price]')].map((price) => clean(price)),
    code: () => [...host.querySelectorAll('.code code')].map((code) => code.textContent).join('\n'),
  };
}

describe('Inject something that is not a class', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it shows the prices', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.prices()).toEqual([]);

    await lesson.predict(0);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('the format made in root does not see the card’s currency', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 0.');
    expect(lesson.currency()).toBe('The card itself injects: USD');
    expect(lesson.prices()).toEqual(['5 EUR', '12 EUR', '20 EUR']);
  });

  it('provided by the card, the format sees it', async () => {
    const lesson = await render();
    await lesson.provideFormat();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.prices()).toEqual(['5 USD', '12 USD', '20 USD']);
    expect(lesson.code()).toContain('{ provide: PRICE_FORMAT, useFactory: priceFormat },');
  });

  it('asks for a new prediction when the providers change', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();
    expect(lesson.verdict()).toContain('Right: 0.');

    await lesson.provideFormat();

    expect(lesson.verdict()).toBe('');
    expect(lesson.prices()).toEqual([]);
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after a run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone('inject-a-non-class')).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone('inject-a-non-class')).toBe(true);
  });
});
