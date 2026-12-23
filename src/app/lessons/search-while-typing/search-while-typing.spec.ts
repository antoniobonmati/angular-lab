import { httpResource, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { SearchWhileTyping } from './search-while-typing';

const slug = 'search-while-typing';

async function render() {
  const fixture = TestBed.createComponent(SearchWhileTyping);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
  };
  await settle(10);
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  return {
    host,
    click,
    settle,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: async () => {
      await click('.run');
      await settle(700);
    },
    type: async (text: string) => {
      const box = host.querySelector<HTMLInputElement>('.demo input')!;
      box.value = text;
      box.dispatchEvent(new Event('input'));
      await settle();
    },
    books: () => host.querySelectorAll('.demo li').length,
    state: () => host.querySelector('.demo [role="status"]')?.textContent?.trim(),
    alert: () => host.querySelector('.demo [role="alert"]')?.textContent?.trim(),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

describe('Search while typing', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('asks for nothing before something is typed', async () => {
    const lesson = await render();

    expect([lesson.books(), lesson.state()]).toEqual([0, 'Type to search.']);
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('empties the list while the next search is on its way', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 4. It is 0.');
    expect(lesson.state()).toBe('Searching…');
    await lesson.settle(700);
    expect([lesson.books(), lesson.state()]).toEqual([2, '2 found.']);
  });

  it('keeps the last results when asked to', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 4.');
    expect([lesson.books(), lesson.state()]).toEqual([4, 'Searching…']);
    await lesson.settle(700);
    expect(lesson.books()).toBe(2);
  });

  it('shows when nothing matches, and when the server fails, with a way to retry', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(4);
    await lesson.run();
    await lesson.settle(700);

    await lesson.type('zzz');
    await lesson.settle(700);
    expect([lesson.books(), lesson.state()]).toEqual([0, 'No book matches “zzz”.']);

    await lesson.type('fail');
    await lesson.settle(700);
    expect([lesson.books(), lesson.alert()]).toEqual([0, 'The search failed. Try again']);
    await lesson.click('.demo [role="alert"] button');
    expect(lesson.state()).toBe('Searching…');
    await lesson.settle(700);

    await lesson.type('  ');
    expect([lesson.state(), lesson.alert()]).toEqual(['Type to search.', undefined]);
  });

  it('starts again when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.books()]).toEqual(['', 0, 0]);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What the lesson and "In depth" say.
describe('Search while typing: the claims', () => {
  async function search() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const words = signal('');
    const books = TestBed.runInInjectionContext(() =>
      httpResource<string[]>(() => (words() ? `/api/books?q=${words()}` : undefined)),
    );
    const type = (text: string) => {
      words.set(text);
      TestBed.tick();
    };
    const server = TestBed.inject(HttpTestingController);
    const stable = () => TestBed.inject(ApplicationRef).whenStable();
    return { books, type, server, stable };
  }

  it('sends nothing while the request is undefined', async () => {
    const { books, type, server } = await search();

    type('');

    server.verify();
    expect(books.status()).toBe('idle');
  });

  it('cancels the request before, and has no value while the new one loads', async () => {
    const { books, type, server, stable } = await search();
    type('a');
    server.expectOne('/api/books?q=a').flush(['Emma']);
    await stable();

    type('ab');
    const second = server.expectOne('/api/books?q=ab');
    expect([books.status(), books.value()]).toEqual(['loading', undefined]);
    type('abc');

    expect(second.cancelled).toBe(true);
    server.expectOne('/api/books?q=abc').flush([]);
    await stable();
  });

  it('throws when the value of a failed request is read', async () => {
    const { books, type, server, stable } = await search();
    type('a');
    server.expectOne('/api/books?q=a').flush(null, { status: 500, statusText: 'Server Error' });
    await stable();

    expect([books.status(), books.hasValue()]).toEqual(['error', false]);
    expect(() => books.value()).toThrow();
  });
});
