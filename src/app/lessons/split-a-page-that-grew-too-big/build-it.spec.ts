/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { SplitAPageThatGrewTooBig } from './split-a-page-that-grew-too-big';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/split-a-page-that-grew-too-big/${file}`, 'utf8').trim();

async function page() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    press: async (name: string, nth = 0) => {
      const named = [...host.querySelectorAll('button')].filter(
        (button) => button.textContent?.trim() === name,
      );
      named[nth]?.click();
      await fixture.whenStable();
    },
  };
}

describe('Split a page that grew too big: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(SplitAPageThatGrewTooBig);
    fixture.componentRef.setInput('slug', 'split-a-page-that-grew-too-big');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/task-count/task-count.ts'),
      source('solution/task-list/task-list.ts'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('counts and lists one task fewer after Done: Cook', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Left: 2']);
    expect(solution.text('button')).toEqual(['Done: Cook', 'Done: Clean']);
    await solution.press('Done: Cook');
    expect(solution.text('p')).toEqual(['Left: 1']);
    expect(solution.text('button')).toEqual(['Done: Clean']);
  });
});
