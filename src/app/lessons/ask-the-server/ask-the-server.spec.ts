import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { demoApi } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { AskTheServer } from './ask-the-server';
import { TitleNow } from './demo';

const slug = 'ask-the-server';

async function render() {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors([demoApi]))],
  });
  const fixture = TestBed.createComponent(AskTheServer);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const clean = (element: Element | null) => element?.textContent?.replace(/\s+/g, ' ').trim();
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const run = () => click('.run');
  const verdict = () => clean(host.querySelector('.why[aria-live="polite"]')) ?? '';
  return {
    host,
    click,
    run,
    verdict,
    toggle: () => click('.switch input'),
    predict: (guess: number) => click(`input[name="prediction"][value="${guess}"]`),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[name="prediction"]:checked').length,
    sent: () => [...host.querySelectorAll('.demo li')].map((line) => clean(line)),
    status: () => clean(host.querySelector('.demo [role="status"]')),
    done: (text: string) => vi.waitFor(() => expect(verdict()).toContain(text), { timeout: 4000 }),
  };
}

describe('Ask the server if a name is free', () => {
  afterEach(() => localStorage.clear());

  it('asks for a prediction before it runs', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    expect(lesson.verdict()).toBe('');

    await lesson.predict(5);

    expect(lesson.runDisabled()).toBe(false);
  });

  it('sends a request for each letter from the third one', async () => {
    const lesson = await render();
    expect(lesson.sent()).toEqual([]);
    await lesson.predict(5);

    await lesson.run();
    await lesson.done('Right: 5.');

    expect(lesson.sent().map((url) => /q=(\w+)/.exec(url ?? '')?.[1])).toEqual([
      'Dra',
      'Drac',
      'Dracu',
      'Dracul',
      'Dracula',
    ]);
    expect(lesson.status()).toBe('“Dracula” is already on the shelf.');
  });

  it('does not mark the empty box invalid before the visitor typed, and does after', async () => {
    const lesson = await render();
    const box = () => lesson.host.querySelector('.demo input')!;
    expect(box().getAttribute('aria-invalid')).toBe('false');
    await lesson.predict(5);

    await lesson.run();
    await lesson.done('Right: 5.');

    expect(box().getAttribute('aria-invalid')).toBe('true');
  });

  it('sends one request with the debounce option', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(5);

    await lesson.run();
    await lesson.done('You said 5. It was 1.');

    expect(lesson.sent()).toHaveLength(1);
    expect(lesson.status()).toBe('“Dracula” is already on the shelf.');
  });

  it('drops a run that is still typing when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();

    await lesson.toggle();
    await new Promise((resolve) => setTimeout(resolve, 1200));

    expect(lesson.verdict()).toBe('');
    expect(lesson.sent()).toEqual([]);
  });
  it('asks for a new prediction when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(5);
    await lesson.run();
    await lesson.done('Right: 5.');

    await lesson.toggle();

    expect(lesson.verdict()).toBe('');
    expect(lesson.checked()).toBe(0);
    expect(lesson.runDisabled()).toBe(true);
  });

  it('counts the lesson as done after its first run, not before', async () => {
    const lesson = await render();
    await lesson.predict(5);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

describe('Ask the server if a name is free: a check that fails', () => {
  it('says so, and promises no retry that the page does not have', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(TitleNow);
    const host: HTMLElement = fixture.nativeElement;
    const box = host.querySelector('input')!;
    fixture.detectChanges();
    box.value = 'Dune';
    box.dispatchEvent(new Event('input'));
    TestBed.tick();

    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.startsWith('/api/books'))
      .flush('', { status: 500, statusText: 'Server error' });

    await vi.waitFor(() => {
      TestBed.tick();
      expect(host.querySelector('[role="status"]')?.textContent).toBe('Could not check the title.');
    });
  });
});
