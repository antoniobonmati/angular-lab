/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './solution/app';
import { routes } from './solution/app.routes';
import { TwoPagesNoReload } from './two-pages-no-reload';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/two-pages-no-reload/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(TwoPagesNoReload);
  fixture.componentRef.setInput('slug', 'two-pages-no-reload');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

describe('Two pages, no reload: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual(
      ['app.routes.ts', 'home.ts', 'about.ts', 'app.ts', 'app.html'].map((file) =>
        source(`solution/${file}`),
      ),
    );
  });

  it('changes the page and the address, and keeps the text of the box', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    router.initialNavigation();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;
    const box = host.querySelector('input')!;
    const go = async (name: string) => {
      [...host.querySelectorAll('a')].find((a) => a.textContent?.trim() === name)!.click();
      await fixture.whenStable();
    };
    box.value = 'milk';

    await go('About');
    expect([host.querySelector('h1')?.textContent, router.url]).toEqual(['About', '/about']);
    await go('Home');
    expect([host.querySelector('h1')?.textContent, router.url]).toEqual(['Home', '/']);
    expect(host.querySelector('input')).toBe(box);
    expect(box.value).toBe('milk');
  });
});
