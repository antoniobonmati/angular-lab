/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { SayWhatIsWrong } from './say-what-is-wrong';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/say-what-is-wrong/${file}`, 'utf8').trim();

/** The code the lesson shows under "Now build it". */
async function shownSolution() {
  const fixture = TestBed.createComponent(SayWhatIsWrong);
  fixture.componentRef.setInput('slug', 'say-what-is-wrong');
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  return [...host.querySelectorAll('app-build-it app-code-sample code')].map((el) =>
    el.textContent?.trim(),
  );
}

async function solution() {
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host: HTMLElement = fixture.nativeElement;
  const box = host.querySelector('input')!;
  return {
    host,
    box,
    text: (selector: string) =>
      [...host.querySelectorAll(selector)].map((el) => el.textContent?.trim()),
    type: async (value: string) => {
      box.value = value;
      box.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    },
    leave: async () => {
      box.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    },
    press: async (name: string) => {
      [...host.querySelectorAll('button')].find((b) => b.textContent?.trim() === name)!.click();
      await fixture.whenStable();
    },
  };
}

describe('Say what is wrong: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    expect(await shownSolution()).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('says Enter a title after leaving the empty box, until a letter is typed', async () => {
    const page = await solution();
    expect(page.text('p')).toEqual([]);

    await page.leave();
    expect(page.text('p')).toEqual(['Enter a title.']);
    expect(page.box.getAttribute('aria-describedby')).toBe(page.host.querySelector('p')!.id);
    await page.type('E');
    expect(page.text('p')).toEqual([]);
  });
});
