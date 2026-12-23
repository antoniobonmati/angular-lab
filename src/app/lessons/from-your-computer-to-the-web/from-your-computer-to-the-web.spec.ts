import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { FromYourComputerToTheWeb } from './from-your-computer-to-the-web';

const slug = 'from-your-computer-to-the-web';

async function render() {
  const fixture = TestBed.createComponent(FromYourComputerToTheWeb);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const texts = (selector: string) =>
    [...host.querySelectorAll(selector)].map((element) =>
      element.textContent?.replace(/\s+/g, ' ').trim(),
    );
  return {
    texts,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    files: () => texts('.files li'),
    addresses: () => texts('.addresses li'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('From your computer to the web', () => {
  afterEach(() => localStorage.clear());

  it('shows the files of the build and the addresses, and asks before it answers', async () => {
    const lesson = await render();

    expect(lesson.files()).toContain('index.html');
    expect(lesson.addresses()).toEqual(['/', '/orders', '/about', '/nope (no such page)']);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('opens only the home address on a host that only serves files', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 3. It is 1.');
    expect(lesson.addresses()).toEqual([
      '/ 200, index.html',
      '/orders 404, no such file',
      '/about 404, no such file',
      '/nope (no such page) 404, no such file',
    ]);
  });

  it('opens all three once unknown addresses get index.html', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 3.');
    expect(lesson.addresses()).toEqual([
      '/ 200, index.html',
      '/orders 200, index.html',
      '/about 200, index.html',
      '/nope (no such page) 200, index.html',
    ]);
  });

  it('answers as the real static server answered', async () => {
    const lesson = await render();
    const log = lesson.texts('.code .pair code')[0]!;
    const served = [...log.matchAll(/GET (\S+) → (\d{3})/g)].map((match) => [match[1], match[2]]);
    await lesson.predict(1);

    await lesson.run();

    const answered = lesson
      .addresses()
      .map((line) => [line!.split(' ')[0], line!.match(/ (\d{3}),/)![1]]);
    expect(served).toEqual(answered);
  });

  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked()]).toEqual(['', 0]);
    expect(lesson.addresses()).toEqual(['/', '/orders', '/about', '/nope (no such page)']);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});
