import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoEventServer } from '../../demo-api/demo-event-source';
import { Progress } from '../../progress';
import { CloseWhatYouOpen } from './close-what-you-open';

const slug = 'close-what-you-open';

async function render() {
  vi.useFakeTimers();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(CloseWhatYouOpen);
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
    fixture,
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
    open: () => clean(host.querySelector('.demo .open')),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Close what you open', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(3);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(3);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();
    await lesson.settle(5000);

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('three visits leave three connections open', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.open()).toBe('Connections open: 3');
    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.verdict()).toContain('Turn the switch on.');
  });

  it('leaves none open when the pages close their connections', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(0);

    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.open()).toBe('Connections open: 0');
    expect(lesson.verdict()).toContain('Right: 0.');
  });

  it('tells a wrong guess what really happened', async () => {
    const lesson = await render();
    await lesson.predict(1);

    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.verdict()).toContain('You said 1. It was 3.');
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(5000);
    expect(lesson.verdict()).toContain('Right: 3.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('gives the same answer on a second run', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    await lesson.settle(5000);
    expect(lesson.verdict()).toContain('You said 1. It was 3.');

    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(5000);

    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('a second run starts from zero connections', async () => {
    const lesson = await render();
    await lesson.predict(3);
    await lesson.run();
    await lesson.settle(5000);
    expect(lesson.open()).toBe('Connections open: 3');

    await lesson.run();
    await lesson.settle(500);

    // Halfway through the second run, only its own connection is counted: the first run's
    // connections ended when it was replaced.
    expect(lesson.open()).toBe('Connections open: 1');
    await lesson.settle(4500);
    expect(lesson.open()).toBe('Connections open: 3');
  });

  it('drops a run in progress when the switch changes, and closes the leaks', async () => {
    const lesson = await render();
    const close = vi.spyOn(DemoEventServer.prototype, 'close');
    await lesson.predict(3);
    await lesson.click('.run');
    await lesson.settle(2000);
    expect(lesson.open()).toBe('Connections open: 2');

    await lesson.toggle();
    await lesson.settle(5000);

    expect(close).toHaveBeenCalled();
    expect(lesson.verdict()).toBe('');
  });

  it('closes the leaked connections when the lesson goes away', async () => {
    const lesson = await render();
    const close = vi.spyOn(DemoEventServer.prototype, 'close');
    await lesson.predict(3);
    await lesson.click('.run');
    await lesson.settle(5000);
    expect(lesson.open()).toBe('Connections open: 3');

    lesson.fixture.destroy();

    expect(close).toHaveBeenCalled();
  });

  it('links to the lesson that shows the practice server', async () => {
    const lesson = await render();

    expect(
      lesson.all('app-build-it a').some((a) => a?.includes('Let the server speak first')),
    ).toBe(true);
  });

  it.each([
    { closes: false, open: 'Connections open: 1' },
    { closes: true, open: 'Connections open: 0' },
  ])('each visit is a real component that is destroyed (closes: $closes)', async (visit) => {
    const lesson = await render();
    if (visit.closes) await lesson.toggle();
    await lesson.predict(0);
    const pages = () => lesson.host.querySelectorAll('.demo app-visited-page').length;

    await lesson.click('.run');
    await lesson.settle(500);
    expect([pages(), lesson.open()]).toEqual([1, 'Connections open: 1']);

    await lesson.settle(500);
    expect([pages(), lesson.open()]).toEqual([0, visit.open]);
  });
});
