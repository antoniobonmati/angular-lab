/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AnimateBetweenPages } from './animate-between-pages';
import { fakeViewTransitions } from './fake-view-transitions';
import { pageTransitions } from './page-transitions';

@Component({ template: 'page' })
class Page {}

describe('Animate between pages: the build-it solution', () => {
  afterEach(() => localStorage.clear());

  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AnimateBetweenPages);
    fixture.componentRef.setInput('slug', 'animate-between-pages');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    const source = (file: string, from: string) => {
      const text = readFileSync(`src/app/lessons/animate-between-pages/${file}`, 'utf8');
      return text.slice(text.indexOf(from)).trim();
    };
    expect(shown).toEqual([
      source('page-transitions.ts', '/** The route entry'),
      source('page-transitions.css', 'h1 {'),
    ]);
    expect(host.querySelector('app-build-it mark')?.textContent).toBe(
      'transition.skipTransition()',
    );
  });

  it('animates a change of page, and skips a change of query only', async () => {
    const fake = fakeViewTransitions();
    TestBed.configureTestingModule({
      providers: [
        provideRouter(
          [
            { path: 'list', component: Page },
            { path: 'item', component: Page },
          ],
          pageTransitions,
        ),
      ],
    });
    const harness = await RouterTestingHarness.create('/list');

    await harness.navigateByUrl('/item');
    await harness.navigateByUrl('/item?sort=title');

    expect(fake.transitions.map((transition) => transition.skipped)).toEqual([false, true]);
    fake.remove();
  });

  it('its CSS stops the movement for reduced motion', () => {
    const css = readFileSync('src/app/lessons/animate-between-pages/page-transitions.css', 'utf8');

    expect(css).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*::view-transition-group\(\*\)[\s\S]*animation: none/,
    );
  });
});
