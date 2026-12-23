/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { provideLocationMocks } from '@angular/common/testing';
import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Progress } from '../../progress';
import { TwoPagesNoReload } from './two-pages-no-reload';

const slug = 'two-pages-no-reload';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/${slug}/${file}`, 'utf8').trim();

/** The same, without the line that gives it the demo's look. */
const code = (file: string) => source(file).replace(/\n {2}styleUrls?: .*,/g, '');

async function render() {
  const fixture = TestBed.createComponent(TwoPagesNoReload);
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

@Component({ template: '<a routerLink="/about">About</a>' })
class NotImported {}

@Component({ template: '<a href="/about">About</a>' })
class PlainHref {}

@Component({ template: 'page' })
class Page {}

describe('Two pages, no reload', () => {
  afterEach(() => localStorage.clear());

  it('keeps the word of the box in App and loses the one in Home, and saves progress', async () => {
    const lesson = await render();
    const boxes = () =>
      [...lesson.host.querySelectorAll<HTMLInputElement>('[stage] input')].map((box) => box.value);
    const address = location.href;

    expect(lesson.runDisabled()).toBe(true);
    await lesson.predict(2);
    expect(lesson.done()).toBe(false);
    await lesson.run();

    expect(lesson.verdict()).toBe('You said 2. 1 box still has its word.');
    expect(boxes()).toEqual(['milk', '']);
    expect(lesson.text('[stage] .address')).toEqual(['/']);
    expect(lesson.done()).toBe(true);

    // The visitor can follow the links too.
    await lesson.click('[stage] a[href$="#/about"]');
    await vi.waitFor(() => expect(lesson.text('[stage] app-about b')).toEqual(['About']));
    expect(lesson.text('[stage] .address')).toEqual(['/about']);
    expect(boxes()).toEqual(['milk']);
    expect(location.href).toBe(address);

    await lesson.run();
    expect(boxes()).toEqual(['milk', '']);
  });

  it('says so when the prediction was right', async () => {
    const lesson = await render();
    await lesson.predict(1);
    await lesson.run();
    expect(lesson.verdict()).toBe('Right: 1.');
  });

  it('shows the code that the demo runs', async () => {
    const lesson = await render();
    expect(lesson.code('[setup]')).toEqual([code('app.routes.ts'), code('app.ts')]);
    expect(lesson.code('.code').slice(0, 2)).toEqual([code('home.ts'), code('about.ts')]);
  });

  it('does nothing with routerLink when RouterLink is not imported', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NotImported);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('a').hasAttribute('href')).toBe(false);
  });

  it('leaves a plain href to the browser', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(PlainHref);
    await fixture.whenStable();
    let handled: boolean | undefined;
    // The last to see the click: keeps the test page where it is.
    const last = (event: Event) => {
      handled = event.defaultPrevented;
      event.preventDefault();
    };
    window.addEventListener('click', last);
    document.body.appendChild(fixture.nativeElement);

    fixture.nativeElement.querySelector('a').click();
    window.removeEventListener('click', last);

    expect(handled).toBe(false);
  });

  it('goes back to the page before with the real history', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Page },
          { path: 'about', component: Page },
        ]),
        provideLocationMocks(),
      ],
    });
    const harness = await RouterTestingHarness.create('/');
    const router = TestBed.inject(Router);
    router.initialNavigation();
    await harness.navigateByUrl('/about');

    TestBed.inject(Location).back();
    await harness.fixture.whenStable();

    await vi.waitFor(() => expect(router.url).toBe('/'));
  });
});
