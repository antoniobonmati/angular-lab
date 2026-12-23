import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { FailuresInOnePlace } from './failures-in-one-place';

const slug = 'failures-in-one-place';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(FailuresInOnePlace);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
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

describe('Handle every failure in one place', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');
    expect(lesson.all('.demo li')).toEqual([]);

    await lesson.predict(5);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(5);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('retries only the read that failed with 500', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(2000);

    expect(lesson.verdict()).toContain('You said 3. It was 5.');
    expect(lesson.all('.demo .arrived')).toEqual(['Requests at the server: 5']);
    expect(lesson.all('.demo li')).toEqual([
      'GET /api/books/99 failed with 404',
      'POST /api/books failed with 500',
      'GET /api/books failed with 500',
    ]);
  });

  it('sends nine when every failure is retried, the 404 and the POST too', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(5);

    await lesson.run();
    await lesson.settle(2000);

    expect(lesson.verdict()).toContain('You said 5. It was 9.');
    expect(lesson.all('.demo li')).toHaveLength(3);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.settle(2000);
    expect(lesson.verdict()).toContain('Right: 5.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });
});
