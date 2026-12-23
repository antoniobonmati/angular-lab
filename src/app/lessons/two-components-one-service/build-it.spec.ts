/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { TwoComponentsOneService } from './two-components-one-service';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/two-components-one-service/${file}`, 'utf8').trim();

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

describe('Two components, one service: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(TwoComponentsOneService);
    fixture.componentRef.setInput('slug', 'two-components-one-service');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/favourites.ts'),
      source('solution/add-book.ts'),
      source('solution/book-list.ts'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('lists in one component the book the other added', async () => {
    const solution = await page();

    expect(solution.text('li')).toEqual(['No books yet.']);
    await solution.press('Add Dune');
    expect(solution.text('li')).toEqual(['Dune']);
  });
});
