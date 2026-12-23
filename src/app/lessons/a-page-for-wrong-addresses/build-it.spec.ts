/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { APageForWrongAddresses } from './a-page-for-wrong-addresses';
import { routes } from './solution/app.routes';

// The new project's App, with the solution's app.html.
@Component({ imports: [RouterOutlet], templateUrl: './solution/app.html' })
class App {}

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-page-for-wrong-addresses/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(APageForWrongAddresses);
  fixture.componentRef.setInput('slug', 'a-page-for-wrong-addresses');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

describe('A page for wrong addresses: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual(
      ['not-found.ts', 'app.routes.ts', 'home.ts', 'app.html'].map((file) =>
        source(`solution/${file}`),
      ),
    );
  });

  it('says Page not found for a wrong address, with a link that goes home', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const router = TestBed.inject(Router);
    const fixture = TestBed.createComponent(App);
    await router.navigateByUrl('/nothing-here');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    expect(host.querySelector('h1')?.textContent).toBe('Page not found');
    host.querySelector('a')!.click();
    await fixture.whenStable();
    expect([router.url, host.querySelector('h1')?.textContent]).toEqual(['/', 'Home']);
  });
});
