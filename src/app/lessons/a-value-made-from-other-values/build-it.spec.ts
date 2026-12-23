/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { AValueMadeFromOtherValues } from './a-value-made-from-other-values';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/a-value-made-from-other-values/${file}`, 'utf8').trim();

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

describe('A value made from other values: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(AValueMadeFromOtherValues);
    fixture.componentRef.setInput('slug', 'a-value-made-from-other-values');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('keeps the area right after Wider and Taller', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['Area: 6']);
    await solution.press('Wider');
    expect(solution.text('p')).toEqual(['Area: 9']);
    await solution.press('Taller');
    expect(solution.text('p')).toEqual(['Area: 12']);
  });
});
