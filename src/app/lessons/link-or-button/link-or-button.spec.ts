/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Progress } from '../../progress';
import { LinkOrButton } from './link-or-button';

const slug = 'link-or-button';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(LinkOrButton);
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

@Component({
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="home" routerLink="/" routerLinkActive="active">Home</a>
    <a
      class="exact"
      routerLink="/"
      routerLinkActive="active"
      [routerLinkActiveOptions]="{ exact: true }"
    >
      Home
    </a>
    <a class="books" routerLink="/books">Books</a>
    <button type="button" routerLink="/books">Books</button>
  `,
})
class Menu {}

@Component({ template: 'page' })
class Page {}

async function menu() {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([
        { path: '', component: Page },
        { path: 'books', component: Page },
      ]),
    ],
  });
  const router = TestBed.inject(Router);
  const fixture = TestBed.createComponent(Menu);
  await router.navigateByUrl('/');
  await fixture.whenStable();
  const get = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;
  return { router, fixture, get };
}

describe('Link or button?', () => {
  afterEach(() => localStorage.clear());

  it('finds an address on the link and none on the button, and saves progress', async () => {
    const lesson = await render();

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 2. The browser got 1 address.');
    expect(lesson.text('[stage] dd')).toEqual([`href="${location.pathname}#/books"`, 'no href']);
    expect(lesson.done()).toBe(true);
  });

  it('opens the books with either of the two', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 1.');
    const books = () => lesson.text('[stage] app-books b');

    await lesson.click('[stage] nav button');
    await vi.waitFor(() => expect(books()).toEqual(['Books']));
    await lesson.click('[stage] app-books a');
    await vi.waitFor(() => expect(books()).toEqual([]));
    await lesson.click('[stage] nav a');
    await vi.waitFor(() => expect(books()).toEqual(['Books']));
    const current = () => lesson.host.querySelector('[stage] nav a')?.getAttribute('aria-current');
    await vi.waitFor(() => expect(current()).toBe('page'));
  });

  it('shows the code that the demo runs', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('app.ts')]);
  });

  it('leaves a click with Ctrl, Command, Shift or the middle button to the browser', async () => {
    const { router, get } = await menu();
    const link = get('.books');
    const handled: boolean[] = [];
    const last = (event: Event) => {
      handled.push(event.defaultPrevented);
      event.preventDefault();
    };
    window.addEventListener('click', last);
    document.body.appendChild(link);

    for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { button: 1 }]) {
      link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ...init }));
    }
    window.removeEventListener('click', last);
    link.remove();

    expect(handled).toEqual([false, false, false, false]);
    expect(router.url).toBe('/');
  });

  it('keeps a link to "/" active on every page, unless it asks for the exact address', async () => {
    const { router, fixture, get } = await menu();

    await router.navigateByUrl('/books');
    await fixture.whenStable();

    expect(get('.home').classList.contains('active')).toBe(true);
    expect(get('.exact').classList.contains('active')).toBe(false);
  });

  it('goes there from a button with routerLink, but gives it no href', async () => {
    const { router, fixture, get } = await menu();

    get('button').click();
    await fixture.whenStable();

    expect(router.url).toBe('/books');
    expect(get('button').hasAttribute('href')).toBe(false);
  });
});
