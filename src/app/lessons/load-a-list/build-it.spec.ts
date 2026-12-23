/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LoadAList } from './load-a-list';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) => readFileSync(`src/app/lessons/load-a-list/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(LoadAList);
  fixture.componentRef.setInput('slug', 'load-a-list');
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

describe('Load a list: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual(
      ['books.json', 'app.ts', 'app.html'].map((file) => source(`solution/${file}`)),
    );
  });

  it('lists the titles of public/books.json', async () => {
    const page = await solution();
    expect(page.text('li')).toEqual([]);

    await page.answer('books.json', source('solution/books.json'));

    expect(page.text('li')).toEqual(['Frankenstein', 'Dracula', 'Emma']);
    page.server.verify();
  });
});
