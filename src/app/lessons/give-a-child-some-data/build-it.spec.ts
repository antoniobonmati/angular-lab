/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { GiveAChildSomeData } from './give-a-child-some-data';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/give-a-child-some-data/${file}`, 'utf8').trim();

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

describe('Give a child some data: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(GiveAChildSomeData);
    fixture.componentRef.setInput('slug', 'give-a-child-some-data');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([
      source('solution/greeting/greeting.ts'),
      source('solution/greeting/greeting.html'),
      source('solution/app.ts'),
      source('solution/app.html'),
    ]);
  });

  it('greets Ana by name and the other one as you', async () => {
    const solution = await page();

    expect(solution.text('app-greeting')).toEqual(['Hello, Ana!', 'Hello, you!']);
  });
});
