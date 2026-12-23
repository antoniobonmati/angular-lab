/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Progress } from '../../progress';
import { OldAngularNewAngular } from './old-angular-new-angular';
import { OldBooksModule } from './old-books';
import { TodayBooks } from './today-books';

const slug = 'old-angular-new-angular';

async function render() {
  const fixture = TestBed.createComponent(OldAngularNewAngular);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why[aria-live="polite"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    toggle: () => click('[setup] input[type="checkbox"]'),
    /** Runs, and waits for the books to arrive and be counted. */
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(host.querySelector('.why h2')).not.toBeNull(), 2000);
    },
    books: () => [...host.querySelectorAll('.demo .book')].map((book) => book.textContent?.trim()),
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    checked: () => host.querySelectorAll('input[type="radio"]:checked').length,
  };
}

const later = () => new Promise((resolve) => setTimeout(resolve, 450));

describe('Old Angular, new Angular', () => {
  afterEach(() => localStorage.clear());

  it('draws no list until the visitor runs it', async () => {
    const lesson = await render();

    expect(lesson.host.querySelector('.demo ul')).toBeNull();
    expect([lesson.runDisabled(), lesson.verdict()]).toEqual([true, '']);
  });

  it('shows none of the books the old component put in a plain field', async () => {
    const lesson = await render();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.books()).toEqual([]);
    expect(lesson.verdict()).toContain('You said 3. It is 0.');
    expect(lesson.verdict()).toContain('holds 3 books');
  });

  it('shows them late, once a click in the component makes Angular look', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.run();

    await lesson.click('.demo button');

    expect(lesson.books()).toEqual(['Emma', 'Dune', 'Ulysses']);
  });

  it('shows all three when the old component keeps them in a signal', async () => {
    const lesson = await render();
    await lesson.toggle();
    await lesson.predict(3);

    await lesson.run();

    expect(lesson.books()).toEqual(['Emma', 'Dune', 'Ulysses']);
    expect(lesson.verdict()).toContain('Right: 3.');
  });

  it('forgets a run that is still waiting when the switch changes', async () => {
    const lesson = await render();
    await lesson.predict(0);
    await lesson.click('.run');

    await lesson.toggle();
    await later();

    expect([lesson.verdict(), lesson.checked()]).toEqual(['', 0]);
    expect(lesson.host.querySelector('.demo ul')).toBeNull();
  });

  it('counts the lesson as done on the first run', async () => {
    const lesson = await render();
    await lesson.predict(0);
    expect(TestBed.inject(Progress).isDone(slug)).toBe(false);

    await lesson.run();

    expect(TestBed.inject(Progress).isDone(slug)).toBe(true);
  });

  it('shows the old and the new component exactly as they are written', async () => {
    const lesson = await render();
    const [old, today] = [...lesson.host.querySelectorAll('.code .pair code')].map(
      (code) => code.textContent!,
    );
    const source = (file: string) =>
      readFileSync(`src/app/lessons/old-angular-new-angular/${file}`, 'utf8');

    // The lint comment in the old templates is not part of what the lesson shows.
    expect(source('old-books.ts').replace(/^ *<!-- eslint.*\n/gm, '')).toContain(old);
    expect(source('today-books.ts')).toContain(today);
  });
});

// What the lesson says about the two ways of writing it.
describe('Old Angular, new Angular: the claims', () => {
  it('draws the books and the likes when written the way of today', async () => {
    const fixture = TestBed.createComponent(TodayBooks);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    await later();
    await fixture.whenStable();
    expect([...page.querySelectorAll('.book')].length).toBe(3);

    page.querySelector('button')!.click();
    await fixture.whenStable();
    expect(page.querySelector('button')?.textContent?.trim()).toBe('Like (1)');
  });

  it('draws an old component when its parent listens to an output it emits', async () => {
    @Component({
      selector: 'app-test-listener',
      imports: [OldBooksModule],
      template: `<app-old-books (loaded)="heard = true" />`,
    })
    class Listener {
      heard = false;
    }
    const fixture = TestBed.createComponent(Listener);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    await later();
    await fixture.whenStable();

    expect(fixture.componentInstance.heard).toBe(true);
    expect(page.querySelectorAll('.book').length).toBe(3);
  });

  it('does not draw a plain field by itself even with Eager, without Zone.js', async () => {
    @Component({
      selector: 'app-test-eager',
      // What `ng update` writes into older components.
      // eslint-disable-next-line @angular-eslint/prefer-on-push-component-change-detection
      changeDetection: ChangeDetectionStrategy.Eager,
      template: `<p>{{ status }} {{ other() }}</p>`,
    })
    class Eager {
      status = 'Saving';
      readonly other = signal('');

      constructor() {
        setTimeout(() => (this.status = 'Saved'), 300);
      }
    }
    const fixture = TestBed.createComponent(Eager);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    await later();
    await fixture.whenStable();
    expect(page.textContent?.trim()).toBe('Saving');

    // Something else asks Angular to draw: an Eager component is read again then.
    fixture.componentInstance.other.set('now');
    await fixture.whenStable();
    expect(page.textContent?.trim()).toBe('Saved now');
  });
});
