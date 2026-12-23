/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LinkOrButton } from './link-or-button';
import { App } from './solution/app';
import { routes } from './solution/app.routes';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/link-or-button/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(LinkOrButton);
  fixture.componentRef.setInput('slug', 'link-or-button');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

describe('Link or button?: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual(
      ['app.routes.ts', 'home.ts', 'books.ts', 'app.ts', 'app.html'].map((file) =>
        source(`solution/${file}`),
      ),
    );
  });

  it('marks the open page, links with real addresses, and goes home from the button', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    router.initialNavigation();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const links = () => [...host.querySelectorAll('a')];
    const marked = () =>
      links()
        .filter((a) => a.getAttribute('aria-current') === 'page')
        .map((a) => a.textContent?.trim());

    expect(links().map((a) => a.getAttribute('href'))).toEqual(['/', '/books']);
    expect(marked()).toEqual(['Home']);
    links()[1].click();
    await fixture.whenStable();
    expect([router.url, marked()]).toEqual(['/books', ['Books']]);

    const button = host.querySelector('button')!;
    expect([button.textContent?.trim(), button.hasAttribute('href')]).toEqual(['I’m done', false]);
    button.click();
    await fixture.whenStable();
    expect([router.url, marked()]).toEqual(['/', ['Home']]);
  });
});
