/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterOutlet } from '@angular/router';
import { ReadAnIdFromTheUrl } from './read-an-id-from-the-url';
import { appConfig } from './solution/app.config';

// The new project's App, with the solution's app.html.
@Component({ imports: [RouterOutlet], templateUrl: './solution/app.html' })
class App {}

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/read-an-id-from-the-url/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(ReadAnIdFromTheUrl);
  fixture.componentRef.setInput('slug', 'read-an-id-from-the-url');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

describe('Read an id from the URL: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const files = ['app.config.ts', 'app.routes.ts', 'books.ts', 'book-list.ts', 'book-page.ts'];
    expect(await shownSolution()).toEqual(
      [...files, 'app.html'].map((file) => source(`solution/${file}`)),
    );
  });

  it('shows the title of the book in the address, or says there is none', async () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    router.initialNavigation();
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    [...host.querySelectorAll('a')].find((a) => a.textContent?.trim() === 'Emma')!.click();
    await fixture.whenStable();
    expect([router.url, host.querySelector('h1')?.textContent]).toEqual(['/books/3', 'Emma']);

    await router.navigateByUrl('/books/9');
    await fixture.whenStable();
    expect(host.querySelector('h1')?.textContent).toBe('No book 9.');
  });
});
