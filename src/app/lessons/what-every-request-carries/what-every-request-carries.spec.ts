import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { WhatEveryRequestCarries } from './what-every-request-carries';

const slug = 'what-every-request-carries';

async function render() {
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(WhatEveryRequestCarries);
  fixture.componentRef.setInput('slug', slug);
  const settle = async () => {
    await fixture.whenStable();
  };
  await settle();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const all = (selector: string) =>
    [...host.querySelectorAll(selector)].map((found) => clean(found));
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    settle,
    clean,
    all,
    click,
    verdict,
    run: () => click('.run'),
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('What every request carries', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.all('.demo li')).toEqual([]);

    await lesson.predict(2);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(2);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('gives the token to every request but the one marked public', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.done('You said 3. It was 2.');

    expect(lesson.all('.demo li')).toEqual([
      'GET /api/books Authorization: Bearer demo-token',
      'PUT /api/books/1 Authorization: Bearer demo-token',
      'GET /api/books/2 (public) no Authorization header',
    ]);
  });

  it('gives it to none when the header is set without clone()', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(2);

    await lesson.run();
    await lesson.done('You said 2. It was 0.');

    expect(lesson.all('.demo li')).toHaveLength(3);
    expect(lesson.all('.demo li').join()).not.toContain('Bearer');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(2);
    await lesson.run();
    await lesson.done('Right: 2.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });
});
