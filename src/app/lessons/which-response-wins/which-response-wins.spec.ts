import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { WhichResponseWins } from './which-response-wins';

const slug = 'which-response-wins';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoApi]))] });
  const fixture = TestBed.createComponent(WhichResponseWins);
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

describe('Which response wins the race?', () => {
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

    await lesson.predict(1);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(1);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('with subscribe, the slowest answer is on screen, although it was asked first', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(1500);

    expect(lesson.all('.demo li')).toEqual([
      'asked for Frankenstein',
      'asked for Dracula',
      'asked for Emma',
      'answered: Dracula',
      'answered: Emma',
      'answered: Frankenstein',
    ]);
    expect(lesson.all('.demo .shown')).toEqual(['Frankenstein']);
    expect(lesson.verdict()).toContain('You said 3. It was 1');
  });

  it('with httpResource, the older requests are cancelled and the last one is shown', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(1500);

    expect(lesson.all('.demo li')).toEqual([
      'asked for Frankenstein',
      'cancelled: Frankenstein',
      'asked for Dracula',
      'cancelled: Dracula',
      'asked for Emma',
      'answered: Emma',
    ]);
    expect(lesson.all('.demo .shown')).toEqual(['Emma']);
    expect(lesson.verdict()).toContain('Right: 3');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(1500);
    expect(lesson.verdict()).toContain('Right: 1');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('drops a run that is still asking when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();
    await lesson.settle(1500);

    expect(lesson.verdict()).toBe('');
    expect(lesson.all('.demo li')).toEqual([]);
  });
});
