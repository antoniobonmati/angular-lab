/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component, computed, input, numberAttribute } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Progress } from '../../progress';
import { ReadAnIdFromTheUrl } from './read-an-id-from-the-url';

const slug = 'read-an-id-from-the-url';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(ReadAnIdFromTheUrl);
  fixture.componentRef.setInput('slug', slug);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const click = async (selector: string) => {
    host.querySelector<HTMLElement>(selector)?.click();
    await fixture.whenStable();
  };
  const verdict = () =>
    host.querySelector('.why h2')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
  return {
    fixture,
    host,
    click,
    verdict,
    predict: (guess: number) => click(`input[type="radio"][value="${guess}"]`),
    run: async () => {
      await click('.run');
      await vi.waitFor(() => expect(verdict()).not.toBe(''));
    },
    runDisabled: () => host.querySelector<HTMLButtonElement>('.run')?.disabled,
    done: () => TestBed.inject(Progress).isDone(slug),
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    code: (within: string) =>
      [...host.querySelectorAll(`${within} app-code-sample code`)].map((el) =>
        el.textContent?.trim(),
      ),
  };
}

@Component({ template: '{{ id() }} and {{ doubled() }}' })
class Doubled {
  readonly id = input.required({ transform: numberAttribute });
  protected readonly doubled = computed(() => this.id() * 2);
}

describe('Read an id from the URL', () => {
  afterEach(() => localStorage.clear());

  it('joins the text "2" and 1 into 21, and saves progress', async () => {
    const lesson = await render();
    const address = location.href;

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 3. It shows 21.');
    expect(lesson.text('[stage] .next')).toEqual(['The next one is book 21.']);
    expect(lesson.text('[stage] .chrome code')).toEqual(['/books/2']);
    expect(lesson.done()).toBe(true);
    expect(location.href).toBe(address);

    // A second run starts from the list again.
    await lesson.run();
    expect(lesson.verdict()).toBe('You said 3. It shows 21.');
  });

  it('adds the numbers once the id is turned into one, after a new prediction', async () => {
    const lesson = await render();
    await lesson.predict(21);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 21.');

    await lesson.click('.switch input');
    expect(lesson.verdict()).toBe('');
    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(3);
    await lesson.run();

    expect(lesson.verdict()).toBe('Right: 3.');
    expect(lesson.text('[stage] .next')).toEqual(['The next one is book 3.']);
  });

  it('shows the code of the page that is on the stage', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')[1]).toEqual(code('book-page-text.ts'));

    await lesson.click('.switch input');

    expect(lesson.code('[setup]')[1]).toEqual(code('book-page-number.ts'));
  });

  it('gives NaN for an id that is not a number', () => {
    expect(numberAttribute('abc')).toBeNaN();
  });

  it('gives the input nothing without withComponentInputBinding()', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'books/:id', component: Doubled }])],
      rethrowApplicationErrors: true,
    });

    await expect(
      RouterTestingHarness.create('/books/2').then((harness) => harness.fixture.whenStable()),
    ).rejects.toThrowError(/NG0950/);
  });

  it('gives the same page the new id, and what is computed from it follows', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'books/:id', component: Doubled }], withComponentInputBinding()),
      ],
    });
    const harness = await RouterTestingHarness.create('/books/2');
    const page = harness.routeNativeElement;

    await harness.navigateByUrl('/books/3');

    expect(harness.routeNativeElement).toBe(page);
    expect(page?.textContent).toBe('3 and 6');
    expect(TestBed.inject(Router).url).toBe('/books/3');
  });
});
