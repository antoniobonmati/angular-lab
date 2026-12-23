/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { TellTheParentSomethingHappened } from './tell-the-parent-something-happened';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/tell-the-parent-something-happened/${file}`, 'utf8').trim();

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

describe('Tell the parent something happened: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(TellTheParentSomethingHappened);
    fixture.componentRef.setInput('slug', 'tell-the-parent-something-happened');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/like-button/like-button.ts'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('adds each press of either button to the same line', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Likes: 0']);
    await solution.press('Like', 0);
    await solution.press('Like', 1);
    expect(solution.text('p')).toEqual(['Likes: 2']);
  });
});
