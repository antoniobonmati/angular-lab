/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoadingEmptyAndFailed } from './loading-empty-and-failed';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/loading-empty-and-failed/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(LoadingEmptyAndFailed);
  fixture.componentRef.setInput('slug', 'loading-empty-and-failed');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

/** The solution, with a stand-in for the files under public/: no provideHttpClient() is needed. */
async function solution() {
  TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
  const server = TestBed.inject(HttpTestingController);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  TestBed.tick();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    server,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    answer: async (address: string, body: string, status = 200) => {
      const request = server.expectOne(address);
      // As the browser would: the file's text, read as JSON.
      request.flush(body && JSON.parse(body), { status, statusText: String(status) });
      await fixture.whenStable();
    },
    press: async (name: string) => {
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!.click();
      fixture.detectChanges();
      TestBed.tick();
    },
  };
}

describe('Loading, empty and failed: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual(
      ['app.ts', 'app.html'].map((file) => source(`solution/${file}`)),
    );
  });

  it('says it is loading, then that there are no books', async () => {
    const page = await solution();
    expect(page.text('[role="status"]')).toEqual(['Loading…']);

    await page.answer('books.json', '[]');

    expect([...page.text('[role="status"]'), ...page.text('li')]).toEqual(['No books yet.']);
  });

  it('says it could not load, and shows the books once loading again works', async () => {
    const page = await solution();
    const button = page.host.querySelector('button');

    await page.answer('books.json', '', 404);
    expect(page.text('[role="status"]')).toEqual(['Could not load the books.']);

    await page.press('Load again');
    expect(page.text('[role="status"]')).toEqual(['Loading…']);
    await page.answer('books.json', '[{ "id": 1, "title": "Emma" }]');

    expect([...page.text('[role="status"]'), ...page.text('li')]).toEqual(['', 'Emma']);
    expect(page.host.querySelector('button')).toBe(button);
  });
});
