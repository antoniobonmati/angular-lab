import { httpResource, provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Book, demoApi, DemoBooks } from '../../demo-api/demo-api';
import { Progress } from '../../progress';
import { CreateEditDelete } from './create-edit-delete';

const slug = 'create-edit-delete';

async function render() {
  const fixture = TestBed.createComponent(CreateEditDelete);
  fixture.componentRef.setInput('slug', slug);
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };
  await settle(10);
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await settle(1000);
  };
  return {
    host,
    click,
    settle,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    run: () => click('.run'),
    books: () => [...host.querySelectorAll('.demo li span')].map((li) => li.textContent?.trim()),
    onServer: () => host.querySelector('.demo output')?.textContent?.trim(),
    inert: () => host.querySelector('.demo')?.hasAttribute('inert'),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
    verdict: () =>
      host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ??
      '',
  };
}

const FOUR = ['Frankenstein', 'Dracula', 'Emma', 'The Time Machine'];

describe('Create, edit, delete', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  it('lists the four books of the server and asks for a prediction', async () => {
    const lesson = await render();

    expect([lesson.books(), lesson.onServer()]).toEqual([FOUR, '4']);
    expect([lesson.inert(), lesson.runDisabled(), lesson.verdict()]).toEqual([true, true, '']);
  });

  it('keeps showing 4 when nothing reloads the list', async () => {
    const lesson = await render();
    await lesson.predict(5);

    await lesson.run();

    expect(lesson.verdict()).toContain('You said 5. It is 4.');
    expect([lesson.books(), lesson.onServer()]).toEqual([FOUR, '5']);
  });

  it('shows 5 when the list is reloaded after the save', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(5);

    await lesson.run();

    expect(lesson.verdict()).toContain('Right: 5.');
    expect(lesson.books()).toEqual([...FOUR, 'Persuasion']);
  });

  it('renames and deletes through the same server', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(5);
    await lesson.run();

    await lesson.click('.demo [aria-label="Rename Dracula"]');
    lesson.host.querySelector<HTMLInputElement>('.demo li input')!.value = 'Carmilla';
    await lesson.click('.demo .save');
    await lesson.click('.demo [aria-label="Delete Emma"]');

    expect(lesson.books()).toEqual(['Frankenstein', 'Carmilla', 'The Time Machine', 'Persuasion']);
    expect(lesson.onServer()).toBe('4');
  });

  it('leaves the other lessons’ books alone', async () => {
    const lesson = await render();
    await lesson.predict(4);

    await lesson.run();

    const shared = TestBed.inject(DemoBooks).answer('GET', new URL('http://demo/api/books'), null);
    expect(shared.body).toHaveLength(4);
  });

  it('starts again, with a new server, when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(4);
    await lesson.run();

    await lesson.toggle();

    expect([lesson.verdict(), lesson.checked(), lesson.onServer()]).toEqual(['', 0, '4']);
  });

  it('counts the lesson as done after a run, not before', async () => {
    const lesson = await render();
    await lesson.predict(4);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });
});

// What "In depth" says about a resource after a write.
describe('Create, edit, delete: the claims', () => {
  async function books() {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([demoApi]))],
    });
    const resource = TestBed.runInInjectionContext(() =>
      httpResource<Book[]>(() => '/api/books', { defaultValue: [] }),
    );
    const stable = () => TestBed.inject(ApplicationRef).whenStable();
    return { resource, stable };
  }

  it('keeps the list while it reloads, and refuses a second reload meanwhile', async () => {
    const { resource, stable } = await books();
    TestBed.tick();
    // The first load is under way.
    expect(resource.reload()).toBe(false);
    await stable();

    expect(resource.reload()).toBe(true);
    expect([resource.status(), resource.value().length]).toEqual(['reloading', 4]);
    await stable();
  });

  it('can have its value changed by hand', async () => {
    const { resource, stable } = await books();
    await stable();

    resource.value.update((list) => list.slice(1));

    expect([resource.status(), resource.value().length]).toEqual(['local', 3]);
  });
});
