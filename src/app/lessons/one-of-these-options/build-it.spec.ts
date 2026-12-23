/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { TestBed } from '@angular/core/testing';
import { diagnose } from '../describe-your-data/diagnose';
import { OneOfTheseOptions } from './one-of-these-options';
import { App } from './solution/app';

/** A file of this lesson, as it is on disk. */
const source = (file: string) =>
  readFileSync(`src/app/lessons/one-of-these-options/${file}`, 'utf8').trim();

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

describe('One of these options: the build-it solution', () => {
  it('shows the source of the solution exactly as it is tested', async () => {
    const fixture = TestBed.createComponent(OneOfTheseOptions);
    fixture.componentRef.setInput('slug', 'one-of-these-options');
    await fixture.whenStable();
    const host: HTMLElement = fixture.nativeElement;

    const shown = [...host.querySelectorAll('app-build-it app-code-sample code')].map((code) =>
      code.textContent?.trim(),
    );
    expect(shown).toEqual([source('solution/app.ts'), source('solution/app.html')]);
  });

  it('shows the price of the chosen size', async () => {
    const solution = await page();

    expect(solution.text('p')).toEqual(['2 euros']);
    await solution.press('Large');
    expect(solution.text('p')).toEqual(['3 euros']);
    await solution.press('Small');
    expect(solution.text('p')).toEqual(['2 euros']);
  });

  it("is refused with 'big' as the size", () => {
    const code = source('solution/app.ts');
    const changed = code.replace("signal<Size>('small')", "signal<Size>('big')");

    expect(diagnose(code)).toEqual([]);
    expect(diagnose(changed)).toEqual([
      "TS2345: Argument of type '\"big\"' is not assignable to parameter of type 'Size'.",
    ]);
  });
});
