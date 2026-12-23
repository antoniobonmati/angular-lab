/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { WhyChangingTheArrayDidNothing } from './why-changing-the-array-did-nothing';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/why-changing-the-array-did-nothing/${file}`, 'utf8').trim();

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

describe('Why changing the array did nothing: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(WhyChangingTheArrayDidNothing);
    fixture.componentRef.setInput('slug', 'why-changing-the-array-did-nothing');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('lists and counts Carla after Invite Carla', async () => {
    const solution = await page();

    expect(solution.text('li')).toEqual(['Ana', 'Ben']);
    expect(solution.text('p')).toEqual(['Guests: 2']);
    await solution.press('Invite Carla');
    expect(solution.text('li')).toEqual(['Ana', 'Ben', 'Carla']);
    expect(solution.text('p')).toEqual(['Guests: 3']);
  });
});
