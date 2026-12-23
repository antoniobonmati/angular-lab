/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { ReactToAClick } from './react-to-a-click';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/react-to-a-click/${file}`, 'utf8').trim();

/** The solution's page, with some of the class's values replaced before the first render. */
async function page(values: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(App);
  Object.assign(fixture.componentInstance, values);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return {
    host,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    press: async (name: string) => {
      [...host.querySelectorAll('button')]
        .find((button) => button.textContent?.trim() === name)
        ?.click();
      await fixture.whenStable();
    },
  };
}

describe('React to a click: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(ReactToAClick);
    fixture.componentRef.setInput('slug', 'react-to-a-click');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('counts each press of Like and goes back to zero with Reset', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Likes: 0']);
    await solution.press('Like');
    await solution.press('Like');
    await solution.press('Like');
    expect(solution.text('p')).toEqual(['Likes: 3']);
    await solution.press('Reset');
    expect(solution.text('p')).toEqual(['Likes: 0']);
  });
});
